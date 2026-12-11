using AgriTrace.Application.Traceability;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Auth;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Infrastructure.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;

namespace AgriTrace.Tests.Traceability;

public sealed class TraceabilityAndQrTests : IDisposable
{
    private static readonly DateTimeOffset BaseTime = new(2026, 10, 1, 8, 0, 0, TimeSpan.Zero);
    private readonly SqliteConnection _conn;
    private readonly AgriTraceDbContext _db;
    private readonly MemoryCache _cache;
    private readonly QrTokenService _qrService;
    private readonly TraceabilityService _service;
    private readonly Guid _ownerId = Guid.NewGuid();
    private readonly Guid _otherUserId = Guid.NewGuid();
    private readonly Cooperative _coop;

    public TraceabilityAndQrTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();
        var options = new DbContextOptionsBuilder<AgriTraceDbContext>().UseSqlite(_conn).Options;
        _db = new AgriTraceDbContext(options);
        _db.Database.EnsureCreated();

        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["QrSettings:Secret"] = "UnitTest_Qr_Hmac_Secret_Key_At_Least_32_Chars_2026!"
            })
            .Build();

        _cache = new MemoryCache(new MemoryCacheOptions());
        _qrService = new QrTokenService(config, TimeProvider.System);
        _service = new TraceabilityService(
            _db, new CooperativeRepository(_db), new HarvestBatchRepository(_db),
            new QrStampRepository(_db), _qrService, new EfUnitOfWork(_db), _cache, TimeProvider.System);

        _db.Regions.Add(Region.Create(3, RegionCode.South, "Miền Nam"));
        _db.Provinces.Add(Province.Create(52, 3, "DT", "Đồng Tháp"));
        _db.Certifications.Add(Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt"));
        _db.Users.AddRange(
            new AppUser { Id = _ownerId, UserName = "coop@dt.vn", Email = "coop@dt.vn", DisplayName = "HTX Đồng Tháp" },
            new AppUser { Id = _otherUserId, UserName = "other@dt.vn", Email = "other@dt.vn", DisplayName = "Other" });

        _coop = Cooperative.Create(_ownerId, 52, "HTX Xoài Cao Lãnh", "1400888999", "Cao Lãnh, Đồng Tháp", BaseTime);
        _coop.Approve(_ownerId, BaseTime);
        _db.Cooperatives.Add(_coop);
        _db.SaveChanges();
    }

    private void AddValidCoopCert()
    {
        var cert = CooperativeCertification.Create(
            _coop.Id, 4, "VG-DT-2026",
            new DateOnly(2026, 1, 1), new DateOnly(2028, 12, 31), "https://dt.vn/cert.pdf");
        cert.Approve(_ownerId, BaseTime);
        _db.CooperativeCertifications.Add(cert);
        _db.SaveChanges();
    }

    [Fact]
    public void QrTokenService_ShouldValidateGenuineToken_AndRejectTamperedOrExpired()
    {
        var batchId = Guid.NewGuid();
        var valid = _qrService.Generate(batchId, "DT-XOAI-01", DateTimeOffset.UtcNow.AddDays(30));

        Assert.Equal(QrValidationStatus.Valid, _qrService.Validate(valid.SignedPayload, out var parsedId, out _));
        Assert.Equal(batchId, parsedId);

        // Giả mạo ký tự đầu của phần chữ ký (tránh ký tự cuối vốn chứa 2 bit padding thừa của Base64URL 32-byte)
        var dotIdx = valid.SignedPayload.IndexOf('.');
        var firstSigChar = valid.SignedPayload[dotIdx + 1];
        var tampered = valid.SignedPayload[..(dotIdx + 1)] + (firstSigChar == 'A' ? 'B' : 'A') + valid.SignedPayload[(dotIdx + 2)..];
        Assert.Equal(QrValidationStatus.Invalid, _qrService.Validate(tampered, out _, out _));
        Assert.Equal(QrValidationStatus.Invalid, _qrService.Validate("not-a-valid-token", out _, out _));

        // Token đã hết hạn → trả Expired
        var expired = _qrService.Generate(batchId, "DT-XOAI-OLD", DateTimeOffset.UtcNow.AddMinutes(-5));
        Assert.Equal(QrValidationStatus.Expired, _qrService.Validate(expired.SignedPayload, out _, out _));
    }

    [Fact]
    public async Task AddLogsAndLock_ShouldBuildHashChain_AndBlockModificationAfterLock()
    {
        var product = await _service.CreateProductAsync(_ownerId, new CreateProductRequest(_coop.Id, "Trái cây", "Xoài Cát Chu", "Ngọt", "kg", 75_000m));
        var batch = await _service.CreateBatchAsync(_ownerId, new CreateBatchRequest(product.Id, "DT-LOG-01", new DateOnly(2026, 8, 1)));

        var log1 = await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.Seeding, "Gieo giống", null, 0, BaseTime));
        var log2 = await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.PesticideApplication, "Phun sinh học", "Bio-Aba", 14, BaseTime.AddDays(5)));

        Assert.Equal(FarmingLog.GenesisHash, log1.PreviousHash);
        Assert.Equal(log1.CurrentHash, log2.PreviousHash);

        await _service.LockLogsAsync(_ownerId, batch.Id);

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.UpdateLogAsync(_ownerId, batch.Id, log2.Id, new UpdateFarmingLogRequest("Sửa lén", "Bio-Aba", 14)));
        Assert.Equal("LOG_LOCKED", ex.ErrorCode);
    }

    [Fact]
    public async Task HarvestBatch_ShouldThrowPhiNotElapsed_WhenHarvestedBeforeQuarantineEnds()
    {
        AddValidCoopCert();
        var product = await _service.CreateProductAsync(_ownerId, new CreateProductRequest(_coop.Id, "Trái cây", "Xoài", "Ngọt", "kg", 75_000m));
        var batch = await _service.CreateBatchAsync(_ownerId, new CreateBatchRequest(product.Id, "DT-PHI-01", new DateOnly(2026, 8, 1)));

        await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.PesticideApplication, "Phun thuốc", "Abamectin", 14, BaseTime));
        await _service.LockLogsAsync(_ownerId, batch.Id);

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.HarvestBatchAsync(_ownerId, batch.Id, new HarvestBatchRequest(100m, 75_000m, new DateOnly(2026, 12, 1), BaseTime.AddDays(10))));
        Assert.Equal("PHI_NOT_ELAPSED", ex.ErrorCode);
    }

    [Fact]
    public async Task HarvestBatch_ShouldThrow_WhenCooperativeHasNoValidCertification()
    {
        var product = await _service.CreateProductAsync(_ownerId, new CreateProductRequest(_coop.Id, "Trái cây", "Xoài", "Ngọt", "kg", 75_000m));
        var batch = await _service.CreateBatchAsync(_ownerId, new CreateBatchRequest(product.Id, "DT-NOCERT-01", new DateOnly(2026, 8, 1)));
        await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.Seeding, "Gieo", null, 0, BaseTime));
        await _service.LockLogsAsync(_ownerId, batch.Id);

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.HarvestBatchAsync(_ownerId, batch.Id, new HarvestBatchRequest(50m, 75_000m, new DateOnly(2026, 12, 1), BaseTime.AddDays(20))));
        Assert.Equal("NO_VALID_CERTIFICATION", ex.ErrorCode);
    }

    [Fact]
    public async Task HarvestAndTracePublic_ShouldVerifySignatureHashChainAndIncrementScanCount()
    {
        AddValidCoopCert();
        var product = await _service.CreateProductAsync(_ownerId, new CreateProductRequest(_coop.Id, "Trái cây", "Xoài Cát Chu", "Chuẩn GlobalGAP", "kg", 80_000m));
        var batch = await _service.CreateBatchAsync(_ownerId, new CreateBatchRequest(product.Id, "DT-TRACE-01", new DateOnly(2026, 8, 1)));

        await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.Seeding, "Xuống giống", null, 0, BaseTime));
        await _service.AddLogAsync(_ownerId, batch.Id, new CreateFarmingLogRequest(LogActivityType.PesticideApplication, "Phun sinh học", "Bio-Aba", 14, BaseTime.AddDays(5)));
        await _service.LockLogsAsync(_ownerId, batch.Id);

        var harvested = await _service.HarvestBatchAsync(
            _ownerId, batch.Id, new HarvestBatchRequest(150m, 80_000m, new DateOnly(2027, 12, 31), BaseTime.AddDays(25)));

        // Quét QR công khai 2 lần liên tiếp (lần 2 đọc từ MemoryCache nhưng ScanCount vẫn tăng chuẩn!)
        var scan1 = await _service.TraceByTokenAsync(harvested.QrStamp.SignedPayload, "127.0.0.1", "TestAgent");
        var scan2 = await _service.TraceByTokenAsync(harvested.QrStamp.SignedPayload, "127.0.0.1", "TestAgent");

        Assert.True(scan1.IsSignatureValid);
        Assert.True(scan1.IsHashChainIntact);
        Assert.False(scan1.IsRecalled);
        Assert.Equal("Đồng Tháp", scan1.ProvinceName);
        Assert.Equal("Miền Nam", scan1.RegionName);
        Assert.Single(scan1.ValidCertifications);
        Assert.Equal(2, scan1.Logs.Count);
        Assert.Equal(1, scan1.ScanCount);
        Assert.Equal(2, scan2.ScanCount);
    }

    [Fact]
    public async Task TracePublic_ShouldRejectTamperedQrToken()
    {
        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.TraceByTokenAsync("fake.signature", "127.0.0.1", "Test"));
        Assert.Equal("QR_INVALID_SIGNATURE", ex.ErrorCode);
    }

    [Fact]
    public async Task CreateProduct_ShouldThrowUnauthorized_WhenCallerDoesNotOwnCooperative_IdorGuard()
    {
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CreateProductAsync(_otherUserId, new CreateProductRequest(_coop.Id, "Trái cây", "Hack", "Hack", "kg", 10_000m)));
    }

    public void Dispose()
    {
        _cache.Dispose();
        _db.Dispose();
        _conn.Dispose();
    }
}