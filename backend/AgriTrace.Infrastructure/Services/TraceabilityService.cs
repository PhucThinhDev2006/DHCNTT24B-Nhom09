using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using AgriTrace.Domain.Enums;
using AgriTrace.Application.Traceability;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Domain.Interfaces;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Infrastructure.Services;

public sealed class TraceabilityService(
    AgriTraceDbContext db,
    ICooperativeRepository coopRepo,
    IHarvestBatchRepository batchRepo,
    IQrStampRepository qrRepo,
    IQrTokenService qrTokenService,
    IUnitOfWork uow,
    IMemoryCache cache,
    TimeProvider clock) : ITraceabilityService
{
    public async Task<ProductDto> CreateProductAsync(Guid ownerUserId, CreateProductRequest req, CancellationToken ct = default)
    {
        var coop = await EnsureOwnedApprovedCoopAsync(ownerUserId, req.CooperativeId, ct);
        var product = Product.Create(
            coop.Id, req.Category, req.Name, req.Description,
            req.Unit, req.BasePrice, req.MetadataJson, clock.GetUtcNow());
        db.Products.Add(product);
        await uow.SaveChangesAsync(ct);
        return MapProduct(product);
    }

    public async Task<ProductDto> UpdateProductAsync(Guid ownerUserId, Guid productId, UpdateProductRequest req, CancellationToken ct = default)
    {
        var product = await db.Products.FindAsync([productId], ct)
            ?? throw new NotFoundException(nameof(Product), productId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, product.CooperativeId, ct);
        product.Update(req.Name, req.Description, req.BasePrice, req.MetadataJson);
        await uow.SaveChangesAsync(ct);
        return MapProduct(product);
    }

    public async Task<IReadOnlyList<ProductDto>> GetMyProductsAsync(Guid ownerUserId, CancellationToken ct = default)
    {
        var coopIds = await db.Cooperatives.AsNoTracking()
            .Where(c => c.OwnerUserId == ownerUserId)
            .Select(c => c.Id)
            .ToListAsync(ct);
        return await db.Products.AsNoTracking()
            .Where(p => coopIds.Contains(p.CooperativeId))
            .OrderBy(p => p.Name)
            .Select(p => new ProductDto(p.Id, p.CooperativeId, p.Category, p.Name, p.Description, p.Unit, p.BasePrice, p.MetadataJson, p.IsActive))
            .ToListAsync(ct);
    }

    public async Task<HarvestBatchDto> CreateBatchAsync(Guid ownerUserId, CreateBatchRequest req, CancellationToken ct = default)
    {
        var product = await db.Products.FindAsync([req.ProductId], ct)
            ?? throw new NotFoundException(nameof(Product), req.ProductId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, product.CooperativeId, ct);
        if (await batchRepo.GetByCodeAsync(req.BatchCode, ct) is not null)
        {
            throw new ConflictException($"Batch code '{req.BatchCode}' already exists.", "BATCH_CODE_EXISTS");
        }
        var batch = HarvestBatch.Create(product.Id, product.CooperativeId, req.BatchCode, req.PlantingDate, req.MetadataJson);
        await batchRepo.AddAsync(batch, ct);
        await uow.SaveChangesAsync(ct);
        return MapBatch(batch);
    }

    public async Task<IReadOnlyList<HarvestBatchDto>> GetMyBatchesAsync(Guid ownerUserId, CancellationToken ct = default)
    {
        var coopIds = await db.Cooperatives.AsNoTracking()
            .Where(c => c.OwnerUserId == ownerUserId)
            .Select(c => c.Id)
            .ToListAsync(ct);
        return await db.HarvestBatches.AsNoTracking()
            .Where(b => coopIds.Contains(b.CooperativeId))
            .OrderByDescending(b => b.PlantingDate)
            .Select(b => new HarvestBatchDto(
                b.Id, b.ProductId, b.CooperativeId, b.BatchCode, b.PlantingDate,
                b.SafeHarvestDate, b.HarvestedAt, b.ExpiryDate,
                b.InitialQuantity, b.AvailableQuantity, b.UnitPrice, b.Status.ToString(), b.RecallReason))
            .ToListAsync(ct);
    }

    private async Task<Cooperative> EnsureOwnedApprovedCoopAsync(Guid ownerUserId, Guid cooperativeId, CancellationToken ct)
    {
        var coop = await coopRepo.GetByIdAsync(cooperativeId, ct)
            ?? throw new NotFoundException(nameof(Cooperative), cooperativeId);
        if (coop.OwnerUserId != ownerUserId)
        {
            throw new UnauthorizedAccessException("You do not own this cooperative.");
        }
        if (!coop.IsApproved)
        {
            throw new BusinessRuleException("Cooperative must be approved before managing products or batches.", "COOP_NOT_APPROVED");
        }
        return coop;
    }

    public async Task<FarmingLogDto> AddLogAsync(Guid ownerUserId, Guid batchId, CreateFarmingLogRequest req, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, batch.CooperativeId, ct);
        if (batch.Status != BatchStatus.Growing)
        {
            throw new BusinessRuleException("Can only add farming logs to a growing batch.", "BATCH_NOT_GROWING");
        }
        var lastLog = await batchRepo.GetLastLogAsync(batchId, ct);
        var nextSeq = (lastLog?.SequenceNo ?? 0) + 1;
        var prevHash = lastLog?.CurrentHash ?? FarmingLog.GenesisHash;
        var log = FarmingLog.Create(
            batchId, nextSeq, req.ActivityType, req.Description,
            req.MaterialName, req.QuarantineDays, req.OccurredAt, prevHash, ownerUserId);
        await batchRepo.AddLogAsync(log, ct);
        await uow.SaveChangesAsync(ct);
        return MapLog(log);
    }

    public async Task<FarmingLogDto> UpdateLogAsync(Guid ownerUserId, Guid batchId, Guid logId, UpdateFarmingLogRequest req, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, batch.CooperativeId, ct);
        var log = await db.FarmingLogs.FirstOrDefaultAsync(l => l.Id == logId && l.BatchId == batchId, ct)
            ?? throw new NotFoundException(nameof(FarmingLog), logId);

        // Chặn sửa log nằm giữa chuỗi (nếu đã có log kế tiếp nối vào CurrentHash của nó)
        var lastLog = await batchRepo.GetLastLogAsync(batchId, ct);
        if (lastLog is not null && log.SequenceNo < lastLog.SequenceNo)
        {
            throw new BusinessRuleException("Cannot modify an intermediate log in the hash chain.", "CHAIN_IMMUTABLE");
        }
        log.UpdateContent(req.Description, req.MaterialName, req.QuarantineDays); // Nếu IsLocked == true -> ném LOG_LOCKED (422)
        await uow.SaveChangesAsync(ct);
        return MapLog(log);
    }

    public async Task<IReadOnlyList<FarmingLogDto>> LockLogsAsync(Guid ownerUserId, Guid batchId, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, batch.CooperativeId, ct);
        var logs = await batchRepo.GetLogsByBatchIdAsync(batchId, ct);
        if (logs.Count == 0)
        {
            throw new BusinessRuleException("No farming logs to lock.", "NO_FARMING_LOGS");
        }
        var now = clock.GetUtcNow();
        foreach (var l in logs) l.Lock(now);
        await uow.SaveChangesAsync(ct);
        return logs.Select(MapLog).ToList();
    }

    public async Task<IReadOnlyList<FarmingLogDto>> GetBatchLogsAsync(Guid ownerUserId, Guid batchId, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, batch.CooperativeId, ct);
        var logs = await batchRepo.GetLogsByBatchIdAsync(batchId, ct);
        return logs.Select(MapLog).ToList();
    }

    public async Task<HarvestResultDto> HarvestBatchAsync(Guid ownerUserId, Guid batchId, HarvestBatchRequest req, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);
        await EnsureOwnedApprovedCoopAsync(ownerUserId, batch.CooperativeId, ct);

        var harvestAt = req.HarvestAt ?? clock.GetUtcNow();
        if (!await coopRepo.HasValidCertificationAsync(batch.CooperativeId, harvestAt, ct))
            throw new BusinessRuleException("Cooperative has no valid approved certification.", "NO_VALID_CERTIFICATION");

        var logs = await batchRepo.GetLogsByBatchIdAsync(batchId, ct);
        batch.Harvest(logs, req.ActualQuantity, req.UnitPrice, req.ExpiryDate, harvestAt);

        var qrExpiry = new DateTimeOffset(req.ExpiryDate.ToDateTime(TimeOnly.MaxValue), TimeSpan.Zero);
        var generated = qrTokenService.Generate(batch.Id, batch.BatchCode, qrExpiry);
        var stamp = QrStamp.Create(batch.Id, generated.TokenHash, generated.SignedPayload, generated.IssuedAt, generated.ExpiresAt);

        await qrRepo.AddAsync(stamp, ct);
        await uow.SaveChangesAsync(ct);

        return new HarvestResultDto(
            MapBatch(batch),
            new QrStampDto(stamp.Id, stamp.BatchId, stamp.SignedPayload, stamp.IssuedAt, stamp.ExpiresAt, stamp.IsRevoked, stamp.RevokedReason, stamp.ScanCount));
    }

        public static string TraceCacheKey(Guid batchId) => $"trace:batch:{batchId:N}";

    public async Task<PublicTraceDto> TraceByTokenAsync(string signedPayload, string? clientIp, string? userAgent, CancellationToken ct = default)
    {
        // 0. Cho phép tra cứu nhanh bằng mã lô (VD: DT-XOAI-001) ngoài chuỗi SignedPayload từ tem QR
        var effectivePayload = signedPayload?.Trim() ?? string.Empty;
        if (!string.IsNullOrWhiteSpace(effectivePayload) && !effectivePayload.Contains('.'))
        {
            var batchByCode = await batchRepo.GetByCodeAsync(effectivePayload.ToUpperInvariant(), ct);
            if (batchByCode is not null)
            {
                var stampByBatch = await db.QrStamps.AsNoTracking()
                    .Where(q => q.BatchId == batchByCode.Id)
                    .OrderByDescending(q => q.IssuedAt)
                    .FirstOrDefaultAsync(ct);
                if (stampByBatch is not null)
                {
                    effectivePayload = stampByBatch.SignedPayload;
                }
            }
        }

        // 1. Xác thực chữ ký HMAC-SHA256 trước (chống tem giả)
        var status = qrTokenService.Validate(effectivePayload, out var batchId, out _);
        if (status == QrValidationStatus.Invalid)
        {
            throw new BusinessRuleException("Invalid or tampered QR signature.", "QR_INVALID_SIGNATURE");
        }

        // 2. Tra cứu QrStamp theo SHA-256 hash & ghi nhận lượt quét
        var tokenHash = qrTokenService.HashPayload(effectivePayload);
        var stamp = await qrRepo.GetByTokenHashAsync(tokenHash, ct)
            ?? throw new NotFoundException(nameof(QrStamp), "token");
        var now = clock.GetUtcNow();
        stamp.IncrementScanCount();
        var ipHash = string.IsNullOrWhiteSpace(clientIp)
            ? null
            : Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(clientIp)));
        await qrRepo.AddScanLogAsync(QrScanLog.Create(stamp.Id, now, ipHash, userAgent), ct);
        await uow.SaveChangesAsync(ct);

        // 3. Đọc phần dữ liệu bất biến từ MemoryCache (TTL 5 phút) — chịu tải hàng nghìn lượt quét/giây
        var cached = await cache.GetOrCreateAsync(TraceCacheKey(batchId), async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
            return await BuildTraceSnapshotAsync(batchId, now, ct);
        }) ?? throw new NotFoundException(nameof(HarvestBatch), batchId);

        // 4. Ghép trạng thái động mới nhất (Hết hạn / Thu hồi / Số lượt quét)
        var isExpired = status == QrValidationStatus.Expired || now > stamp.ExpiresAt;
        var isRecalled = stamp.IsRevoked || cached.Status == BatchStatus.Recall.ToString();

        return cached with
        {
            IsSignatureValid = true,
            IsExpired = isExpired,
            IsRecalled = isRecalled,
            RecallReason = stamp.RevokedReason ?? cached.RecallReason,
            ScanCount = stamp.ScanCount
        };
    }

    private async Task<PublicTraceDto> BuildTraceSnapshotAsync(Guid batchId, DateTimeOffset now, CancellationToken ct)
    {
        var info = await (
            from b in db.HarvestBatches.AsNoTracking()
            join p in db.Products.AsNoTracking() on b.ProductId equals p.Id
            join c in db.Cooperatives.AsNoTracking() on b.CooperativeId equals c.Id
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            where b.Id == batchId
            select new { Batch = b, Product = p, Coop = c, Province = pr, Region = r }
        ).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(nameof(HarvestBatch), batchId);

        var today = DateOnly.FromDateTime(now.UtcDateTime);
        var certs = await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where cc.CooperativeId == info.Coop.Id
                && cc.Status == VerificationStatus.Approved
                && cc.ExpiryDate >= today
            select $"{cert.Name} ({cc.CertificateNumber})"
        ).ToListAsync(ct);
        var logs = await batchRepo.GetLogsByBatchIdAsync(batchId, ct);

        // Xác minh toàn vẹn toàn bộ chuỗi băm SHA-256 từ bản ghi 1 -> n
        var isIntact = logs.Count > 0;
        var expectedPrev = FarmingLog.GenesisHash;
        foreach (var l in logs)
        {
            if (!l.VerifyIntegrity(expectedPrev)) 
            { 
                isIntact = false; 
                break; 
            }
            expectedPrev = l.CurrentHash;
        }

        return new PublicTraceDto(
            info.Batch.BatchCode, info.Product.Name, info.Product.Category, info.Product.Unit,
            info.Coop.Name, info.Province.Name, info.Region.Name, certs,
            info.Batch.PlantingDate, info.Batch.SafeHarvestDate, info.Batch.HarvestedAt, info.Batch.ExpiryDate,
            info.Batch.Status.ToString(), true, false,
            info.Batch.Status == BatchStatus.Recall, info.Batch.RecallReason,
            isIntact, 0, logs.Select(MapLog).ToList());
    }

    private static FarmingLogDto MapLog(FarmingLog l) =>
        new(l.Id, l.BatchId, l.SequenceNo, l.ActivityType.ToString(), l.Description,
            l.MaterialName, l.QuarantineDays, l.OccurredAt, l.SafeDate,
            l.IsLocked, l.LockedAt, l.PreviousHash, l.CurrentHash);

    private static ProductDto MapProduct(Product p) =>
        new(p.Id, p.CooperativeId, p.Category, p.Name, p.Description, p.Unit, p.BasePrice, p.MetadataJson, p.IsActive);

    private static HarvestBatchDto MapBatch(HarvestBatch b) =>
        new(b.Id, b.ProductId, b.CooperativeId, b.BatchCode, b.PlantingDate,
            b.SafeHarvestDate, b.HarvestedAt, b.ExpiryDate,
            b.InitialQuantity, b.AvailableQuantity, b.UnitPrice, b.Status.ToString(), b.RecallReason);
}