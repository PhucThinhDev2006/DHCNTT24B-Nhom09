using System.Text.Json;
using AgriTrace.Application.Operations;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Domain.Interfaces;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace AgriTrace.Infrastructure.Services;

public sealed class StaffOperationsService(
    AgriTraceDbContext db,
    IHarvestBatchRepository batchRepo,
    IUnitOfWork uow,
    IMemoryCache cache,
    TimeProvider clock) : IStaffOperationsService
{
    public async Task<IReadOnlyList<StaffCooperativeItemDto>> GetCooperativesForReviewAsync(CancellationToken ct = default)
    {
        var items = await (
            from c in db.Cooperatives.AsNoTracking()
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            join u in db.Users.AsNoTracking() on c.OwnerUserId equals u.Id into owners
            from owner in owners.DefaultIfEmpty()
            select new
            {
                c.Id,
                c.Name,
                c.TaxCode,
                c.Address,
                ProvinceName = pr.Name,
                RegionName = r.Name,
                OwnerDisplayName = owner != null ? owner.DisplayName : "Chủ nhiệm HTX",
                c.Status,
                c.RejectionReason,
                c.CreatedAt
            }
        ).ToListAsync(ct);

        return items
            .OrderBy(x => x.Status == VerificationStatus.Pending ? 0 : 1)
            .ThenByDescending(x => x.CreatedAt)
            .Select(x => new StaffCooperativeItemDto(
                x.Id, x.Name, x.TaxCode, x.Address, x.ProvinceName, x.RegionName,
                x.OwnerDisplayName, x.Status.ToString(), x.RejectionReason, x.CreatedAt))
            .ToList();
    }

    public async Task<IReadOnlyList<StaffCertificationItemDto>> GetCertificationsForReviewAsync(CancellationToken ct = default)
    {
        var items = await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            join coop in db.Cooperatives.AsNoTracking() on cc.CooperativeId equals coop.Id
            join pr in db.Provinces.AsNoTracking() on coop.ProvinceId equals pr.Id
            select new
            {
                cc.Id,
                cc.CooperativeId,
                CooperativeName = coop.Name,
                ProvinceName = pr.Name,
                cc.CertificationId,
                CertificationName = cert.Name,
                cc.CertificateNumber,
                cc.IssuedDate,
                cc.ExpiryDate,
                cc.EvidenceUrl,
                cc.Status,
                cc.RejectionReason
            }
        ).ToListAsync(ct);

        return items
            .OrderBy(x => x.Status == VerificationStatus.Pending ? 0 : 1)
            .ThenByDescending(x => x.ExpiryDate)
            .Select(x => new StaffCertificationItemDto(
                x.Id, x.CooperativeId, x.CooperativeName, x.ProvinceName,
                x.CertificationId, x.CertificationName, x.CertificateNumber,
                x.IssuedDate, x.ExpiryDate, x.EvidenceUrl,
                x.Status.ToString(), x.RejectionReason))
            .ToList();
    }

    public async Task<IReadOnlyList<StaffViolationReportDto>> GetViolationReportsAsync(CancellationToken ct = default)
    {
        var reports = await db.ViolationReports.AsNoTracking().ToListAsync(ct);
        if (reports.Count == 0) return [];

        return await MapReportsAsync(reports, ct);
    }

    public async Task<StaffViolationReportDto> CreateViolationReportAsync(
        Guid reporterUserId, CreateViolationReportRequest req, CancellationToken ct = default)
    {
        var productId = req.ProductId;
        if (productId is null && req.BatchId.HasValue)
        {
            var batch = await db.HarvestBatches.AsNoTracking()
                .FirstOrDefaultAsync(b => b.Id == req.BatchId.Value, ct)
                ?? throw new NotFoundException(nameof(HarvestBatch), req.BatchId.Value);
            productId = batch.ProductId;
        }

        var report = ViolationReport.Create(reporterUserId, productId, req.BatchId, req.Reason, clock.GetUtcNow());
        db.ViolationReports.Add(report);
        await uow.SaveChangesAsync(ct);

        var mapped = await MapReportsAsync([report], ct);
        return mapped[0];
    }

    public async Task<StaffViolationReportDto> ResolveReportAsync(
        Guid staffUserId, Guid reportId, HandleViolationReportRequest req, CancellationToken ct = default) =>
        await CloseReportAsync(staffUserId, reportId, true, req.ResolutionNote, ct);

    public async Task<StaffViolationReportDto> DismissReportAsync(
        Guid staffUserId, Guid reportId, HandleViolationReportRequest req, CancellationToken ct = default) =>
        await CloseReportAsync(staffUserId, reportId, false, req.ResolutionNote, ct);

    private async Task<StaffViolationReportDto> CloseReportAsync(
        Guid staffUserId, Guid reportId, bool resolve, string note, CancellationToken ct)
    {
        var report = await db.ViolationReports.FindAsync([reportId], ct)
            ?? throw new NotFoundException(nameof(ViolationReport), reportId);
        var now = clock.GetUtcNow();
        var oldJson = JsonSerializer.Serialize(new { Status = report.Status.ToString(), report.ResolutionNote });

        if (resolve) report.Resolve(staffUserId, note, now);
        else report.Dismiss(staffUserId, note, now);

        var newJson = JsonSerializer.Serialize(new { Status = report.Status.ToString(), report.ResolutionNote });
        db.AuditLogs.Add(AuditLog.Create(
            staffUserId,
            resolve ? "RESOLVE_VIOLATION_REPORT" : "DISMISS_VIOLATION_REPORT",
            nameof(ViolationReport),
            report.Id.ToString(),
            oldJson,
            newJson,
            now));

        await uow.SaveChangesAsync(ct);
        var mapped = await MapReportsAsync([report], ct);
        return mapped[0];
    }

    public async Task<bool> SetProductActiveAsync(Guid staffUserId, Guid productId, bool isActive, CancellationToken ct = default)
    {
        var product = await db.Products.FindAsync([productId], ct)
            ?? throw new NotFoundException(nameof(Product), productId);

        var now = clock.GetUtcNow();
        var oldJson = JsonSerializer.Serialize(new { product.IsActive });

        if (isActive) product.Activate();
        else product.Suspend();

        var newJson = JsonSerializer.Serialize(new { product.IsActive });
        db.AuditLogs.Add(AuditLog.Create(
            staffUserId,
            isActive ? "ACTIVATE_PRODUCT" : "SUSPEND_PRODUCT",
            nameof(Product),
            product.Id.ToString(),
            oldJson,
            newJson,
            now));

        await uow.SaveChangesAsync(ct);
        return product.IsActive;
    }

    public async Task<IReadOnlyList<StaffRecallBatchDto>> GetRecallableBatchesAsync(string? search = null, CancellationToken ct = default)
    {
        var query = from b in db.HarvestBatches.AsNoTracking()
                    join p in db.Products.AsNoTracking() on b.ProductId equals p.Id
                    join c in db.Cooperatives.AsNoTracking() on b.CooperativeId equals c.Id
                    join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
                    join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
                    where b.Status != BatchStatus.Growing
                    select new
                    {
                        Batch = b,
                        ProductName = p.Name,
                        p.Unit,
                        CooperativeName = c.Name,
                        ProvinceName = pr.Name,
                        RegionName = r.Name
                    };

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToUpperInvariant();
            query = query.Where(x =>
                x.Batch.BatchCode.ToUpper().Contains(term) ||
                x.ProductName.ToUpper().Contains(term));
        }

        var rows = await query.ToListAsync(ct);
        if (rows.Count == 0) return [];

        var batchIds = rows.Select(x => x.Batch.Id).ToList();
        var affectedRows = await (
            from oi in db.OrderItems.AsNoTracking()
            join o in db.Orders.AsNoTracking() on oi.OrderId equals o.Id
            join u in db.Users.AsNoTracking() on o.CustomerId equals u.Id into users
            from customer in users.DefaultIfEmpty()
            where batchIds.Contains(oi.BatchId)
            select new
            {
                oi.BatchId,
                OrderId = o.Id,
                o.OrderCode,
                CustomerName = customer != null ? customer.DisplayName : "Khách hàng",
                CustomerEmail = customer != null ? (customer.Email ?? string.Empty) : string.Empty,
                oi.Quantity,
                OrderStatus = o.Status.ToString(),
                o.CreatedAt
            }
        ).ToListAsync(ct);

        var affectedByBatch = affectedRows
            .GroupBy(x => x.BatchId)
            .ToDictionary(g => g.Key, g => g.OrderByDescending(i => i.CreatedAt).ToList());

        return rows
            .OrderByDescending(x => x.Batch.Status == BatchStatus.Recall)
            .ThenByDescending(x => x.Batch.HarvestedAt)
            .Select(x =>
            {
                var isRecalled = x.Batch.Status == BatchStatus.Recall;
                var orders = affectedByBatch.TryGetValue(x.Batch.Id, out var list)
                    ? list.Select(o => new AffectedOrderDto(
                        o.OrderId, o.OrderCode, o.CustomerName, o.CustomerEmail,
                        o.Quantity, x.Unit, o.OrderStatus, isRecalled)).ToList()
                    : [];

                return new StaffRecallBatchDto(
                    x.Batch.Id,
                    x.Batch.BatchCode,
                    x.Batch.ProductId,
                    x.ProductName,
                    x.Unit,
                    x.CooperativeName,
                    x.RegionName,
                    x.ProvinceName,
                    x.Batch.HarvestedAt,
                    x.Batch.ExpiryDate,
                    x.Batch.InitialQuantity,
                    x.Batch.AvailableQuantity,
                    x.Batch.Status.ToString(),
                    isRecalled,
                    x.Batch.RecallReason,
                    orders);
            })
            .ToList();
    }

    public async Task<StaffRecallBatchDto> RecallBatchAsync(
        Guid staffUserId, Guid batchId, RecallBatchRequest req, CancellationToken ct = default)
    {
        var batch = await batchRepo.GetByIdAsync(batchId, ct)
            ?? throw new NotFoundException(nameof(HarvestBatch), batchId);

        var now = clock.GetUtcNow();
        var oldJson = JsonSerializer.Serialize(new
        {
            Status = batch.Status.ToString(),
            batch.AvailableQuantity,
            batch.RecallReason
        });

        batch.Recall(req.Reason);

        // Thu hồi toàn bộ tem QR của lô này để bật cảnh báo đỏ tức thì
        var stamps = await db.QrStamps.Where(q => q.BatchId == batch.Id).ToListAsync(ct);
        foreach (var stamp in stamps)
        {
            stamp.Revoke(req.Reason);
        }

        var newJson = JsonSerializer.Serialize(new
        {
            Status = batch.Status.ToString(),
            batch.AvailableQuantity,
            batch.RecallReason
        });

        db.AuditLogs.Add(AuditLog.Create(
            staffUserId,
            "RECALL_BATCH",
            nameof(HarvestBatch),
            batch.Id.ToString(),
            oldJson,
            newJson,
            now));

        await uow.SaveChangesAsync(ct);

        // Hủy cache trang truy xuất công khai ngay lập tức
        cache.Remove(TraceabilityService.TraceCacheKey(batch.Id));

        var list = await GetRecallableBatchesAsync(batch.BatchCode, ct);
        return list.First(b => b.BatchId == batch.Id);
    }

    private async Task<IReadOnlyList<StaffViolationReportDto>> MapReportsAsync(
        IReadOnlyList<ViolationReport> reports, CancellationToken ct)
    {
        var productIds = reports.Where(r => r.ProductId.HasValue).Select(r => r.ProductId!.Value).Distinct().ToList();
        var batchIds = reports.Where(r => r.BatchId.HasValue).Select(r => r.BatchId!.Value).Distinct().ToList();
        var reporterIds = reports.Select(r => r.ReporterId).Distinct().ToList();

        var batches = await db.HarvestBatches.AsNoTracking()
            .Where(b => batchIds.Contains(b.Id))
            .ToDictionaryAsync(b => b.Id, ct);

        foreach (var b in batches.Values)
        {
            if (!productIds.Contains(b.ProductId)) productIds.Add(b.ProductId);
        }

        var products = await db.Products.AsNoTracking()
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id, ct);

        var coopIds = products.Values.Select(p => p.CooperativeId).Distinct().ToList();
        var coops = await (
            from c in db.Cooperatives.AsNoTracking()
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            where coopIds.Contains(c.Id)
            select new { c.Id, c.Name, ProvinceName = pr.Name }
        ).ToDictionaryAsync(x => x.Id, ct);

        var users = await db.Users.AsNoTracking()
            .Where(u => reporterIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, ct);

        var completedBuyers = await (
            from o in db.Orders.AsNoTracking()
            join oi in db.OrderItems.AsNoTracking() on o.Id equals oi.OrderId
            where reporterIds.Contains(o.CustomerId) && productIds.Contains(oi.ProductId)
            select new { o.CustomerId, oi.ProductId }
        ).ToListAsync(ct);

        var buyerLookup = completedBuyers.Select(x => (x.CustomerId, x.ProductId)).ToHashSet();

        return reports
            .OrderBy(r => r.Status == ReportStatus.Open ? 0 : 1)
            .ThenByDescending(r => r.CreatedAt)
            .Select(r =>
            {
                batches.TryGetValue(r.BatchId ?? Guid.Empty, out var batch);
                var effectiveProductId = r.ProductId ?? batch?.ProductId;
                products.TryGetValue(effectiveProductId ?? Guid.Empty, out var product);
                var coopInfo = product is not null && coops.TryGetValue(product.CooperativeId, out var c) ? c : null;
                users.TryGetValue(r.ReporterId, out var reporter);

                var hasBought = effectiveProductId.HasValue && buyerLookup.Contains((r.ReporterId, effectiveProductId.Value));
                var shortCode = $"RPT-{r.CreatedAt:yyyy}-{r.Id.ToString("N")[..4].ToUpperInvariant()}";

                return new StaffViolationReportDto(
                    r.Id,
                    shortCode,
                    effectiveProductId,
                    product?.Name ?? "Nông sản AgriTrace",
                    product is not null && !product.IsActive,
                    r.BatchId,
                    batch?.BatchCode ?? "—",
                    coopInfo?.Name ?? "Hợp tác xã",
                    coopInfo?.ProvinceName ?? "Việt Nam",
                    reporter?.DisplayName ?? "Khách hàng",
                    hasBought ? "Đã mua" : "Người tra cứu QR",
                    r.Reason,
                    r.Status.ToString(),
                    r.ResolutionNote,
                    r.CreatedAt,
                    r.HandledAt);
            })
            .ToList();
    }
}
