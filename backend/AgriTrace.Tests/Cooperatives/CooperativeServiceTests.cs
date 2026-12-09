using AgriTrace.Application.Cooperatives;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Infrastructure.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Tests.Cooperatives;

public sealed class CooperativeServiceTests : IDisposable
{
    private readonly SqliteConnection _conn;
    private readonly AgriTraceDbContext _db;
    private readonly CooperativeService _service;
    private readonly Guid _ownerA = Guid.NewGuid();
    private readonly Guid _ownerB = Guid.NewGuid();
    private readonly Guid _staffId = Guid.NewGuid();
    public CooperativeServiceTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();
        var options = new DbContextOptionsBuilder<AgriTraceDbContext>().UseSqlite(_conn).Options;
        _db = new AgriTraceDbContext(options);
        _db.Database.EnsureCreated();

        _db.Regions.Add(Region.Create(3, RegionCode.South, "Miền Nam"));
        _db.Provinces.Add(Province.Create(52, 3, "DT", "Đồng Tháp"));
        _db.Certifications.Add(Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt"));
        _db.Users.AddRange(
            new AppUser { Id = _ownerA, UserName = "a@dt.vn", Email = "a@dt.vn", DisplayName = "HTX A" },
            new AppUser { Id = _ownerB, UserName = "b@dt.vn", Email = "b@dt.vn", DisplayName = "HTX B" },
            new AppUser { Id = _staffId, UserName = "s@dt.vn", Email = "s@dt.vn", DisplayName = "Staff" });
        _db.SaveChanges();

        _service = new CooperativeService(_db, new CooperativeRepository(_db), new EfUnitOfWork(_db), TimeProvider.System);
    }

    [Fact]
    public async Task RegisterAsync_ShouldCreatePendingCoop_AndRejectDuplicateTaxCode()
    {
        var dto = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX Xoài Cao Lãnh", "1400123456", "Cao Lãnh"));
        Assert.Equal("Pending", dto.Status);
        var ex = await Assert.ThrowsAsync<ConflictException>(() =>
            _service.RegisterAsync(_ownerB, new CreateCooperativeRequest(52, "HTX Khác", "1400123456", "Sa Đéc")));
        Assert.Equal("TAX_CODE_EXISTS", ex.ErrorCode);
    }

    [Fact]
    public async Task UpdateAsync_ShouldThrowUnauthorized_WhenCallerIsNotOwner_IdorGuard()
    {
        var coop = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX A", "1400000001", "Cao Lãnh"));
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.UpdateAsync(_ownerB, coop.Id, new UpdateCooperativeRequest(52, "Bị sửa lén", "Hack")));
    }

    [Fact]
    public async Task SubmitCertificationAsync_ShouldThrowUnauthorized_WhenCallerIsNotOwner_IdorGuard()
    {
        var coop = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX A", "1400000002", "Cao Lãnh"));
        var req = new SubmitCertificationRequest(4, "VG-001", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://dt.vn/c.pdf");
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.SubmitCertificationAsync(_ownerB, coop.Id, req));
    }

    [Fact]
    public async Task SubmitCertificationAsync_ShouldRejectDuplicateCertificateNumber()
    {
        var coop = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX A", "1400000003", "Cao Lãnh"));
        var req = new SubmitCertificationRequest(4, "VG-DUP-01", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://dt.vn/c.pdf");
        var first = await _service.SubmitCertificationAsync(_ownerA, coop.Id, req);
        Assert.Equal("Pending", first.Status);
        var ex = await Assert.ThrowsAsync<ConflictException>(() =>
            _service.SubmitCertificationAsync(_ownerA, coop.Id, req));
        Assert.Equal("CERT_NUMBER_EXISTS", ex.ErrorCode);
    }

    [Fact]
    public async Task ReviewCooperativeAsync_ShouldApproveAndWriteAuditLog()
    {
        var coop = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX Sen", "1400000004", "Tháp Mười"));
        Assert.Single(await _service.GetPendingCooperativesAsync());
        var approved = await _service.ReviewCooperativeAsync(_staffId, coop.Id, new ReviewDecisionRequest(true));
        Assert.Equal("Approved", approved.Status);
        Assert.Empty(await _service.GetPendingCooperativesAsync());
        var audit = await _db.AuditLogs.SingleAsync(a => a.EntityId == coop.Id.ToString());
        Assert.Equal("APPROVE_COOPERATIVE", audit.Action);
        Assert.Equal(_staffId, audit.ActorUserId);
    }

    [Fact]
    public async Task ReviewCertificationAsync_ShouldRejectWithReasonAndWriteAuditLog()
    {
        var coop = await _service.RegisterAsync(_ownerA, new CreateCooperativeRequest(52, "HTX Quýt", "1400000005", "Lai Vung"));
        var cert = await _service.SubmitCertificationAsync(_ownerA, coop.Id,
            new SubmitCertificationRequest(4, "VG-REJ-01", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://dt.vn/c.pdf"));

        // Thiếu lý do khi từ chối → bị Domain chặn
        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.ReviewCertificationAsync(_staffId, cert.Id, new ReviewDecisionRequest(false, "")));
        Assert.Equal("REJECTION_REASON_REQUIRED", ex.ErrorCode);

        // Từ chối có lý do → thành công & ghi AuditLog
        var rejected = await _service.ReviewCertificationAsync(_staffId, cert.Id, new ReviewDecisionRequest(false, "Ảnh mờ không đọc được số"));
        Assert.Equal("Rejected", rejected.Status);
        Assert.Equal("Ảnh mờ không đọc được số", rejected.RejectionReason);
        Assert.True(await _db.AuditLogs.AnyAsync(a => a.Action == "REJECT_CERTIFICATION" && a.EntityId == cert.Id.ToString()));
    }

    public void Dispose()
    {
        _db.Dispose();
        _conn.Dispose();
    }
}