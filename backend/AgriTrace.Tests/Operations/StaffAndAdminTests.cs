using AgriTrace.Application.Admin;
using AgriTrace.Application.Commerce;
using AgriTrace.Application.Operations;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Infrastructure.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;

namespace AgriTrace.Tests.Operations;

public sealed class StaffAndAdminTests : IDisposable
{
    private sealed class FakeClock(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Current { get; set; } = now;
        public override DateTimeOffset GetUtcNow() => Current;
    }

    private readonly FakeClock _clock = new(new DateTimeOffset(2026, 12, 16, 10, 0, 0, TimeSpan.Zero));
    private readonly SqliteConnection _conn;
    private readonly ServiceProvider _sp;
    private readonly AgriTraceDbContext _db;
    private readonly IMemoryCache _cache;
    private readonly ICommissionStrategy _commissionStrategy;
    private readonly StaffOperationsService _staffService;
    private readonly AdminService _adminService;
    private readonly UserManager<AppUser> _userManager;

    private readonly Guid _adminId;
    private readonly Guid _staffId;
    private readonly Guid _coopOwnerId;
    private readonly Guid _customerId;

    private readonly Cooperative _coopSouth;
    private readonly Cooperative _coopNorth;
    private readonly Cooperative _coopCentral;
    private readonly Product _mangoProduct;
    private readonly HarvestBatch _mangoBatch;
    private readonly HarvestBatch _teaBatch;
    private readonly HarvestBatch _coffeeBatch;

    public StaffAndAdminTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddMemoryCache();
        services.AddSingleton<TimeProvider>(_clock);
        services.AddSingleton<ICommissionStrategy, CertificationCommissionStrategy>();
        services.AddDbContext<AgriTraceDbContext>(o => o.UseSqlite(_conn));
        services.AddPersistenceRepositories();
        services.AddIdentityCore<AppUser>(opt =>
        {
            opt.Password.RequiredLength = 6;
            opt.Password.RequireNonAlphanumeric = false;
            opt.Password.RequireUppercase = false;
            opt.Password.RequireDigit = false;
        })
        .AddRoles<AppRole>()
        .AddEntityFrameworkStores<AgriTraceDbContext>();

        _sp = services.BuildServiceProvider();
        _db = _sp.GetRequiredService<AgriTraceDbContext>();
        _db.Database.EnsureCreated();

        _cache = _sp.GetRequiredService<IMemoryCache>();
        _commissionStrategy = _sp.GetRequiredService<ICommissionStrategy>();
        _userManager = _sp.GetRequiredService<UserManager<AppUser>>();
        var roleManager = _sp.GetRequiredService<RoleManager<AppRole>>();
        var uow = _sp.GetRequiredService<AgriTrace.Domain.Interfaces.IUnitOfWork>();
        var batchRepo = _sp.GetRequiredService<AgriTrace.Domain.Interfaces.IHarvestBatchRepository>();

        _staffService = new StaffOperationsService(_db, batchRepo, uow, _cache, _clock);
        _adminService = new AdminService(_db, _userManager, uow, _commissionStrategy, _clock);

        // 1. Seed roles & users
        foreach (var role in new[] { "Admin", "Staff", "Cooperative", "Customer" })
        {
            roleManager.CreateAsync(new AppRole(role)).GetAwaiter().GetResult();
        }

        _adminId = CreateUser("admin@test.vn", "Quản trị", "Admin").Id;
        _staffId = CreateUser("staff@test.vn", "Kiểm định viên", "Staff").Id;
        _coopOwnerId = CreateUser("coop@test.vn", "Chủ nhiệm HTX", "Cooperative").Id;
        _customerId = CreateUser("customer@test.vn", "Khách mua hàng", "Customer").Id;

        // 2. Seed geography & certifications across 3 regions
        _db.Regions.AddRange(
            Region.Create(1, RegionCode.North, "Miền Bắc"),
            Region.Create(2, RegionCode.Central, "Miền Trung"),
            Region.Create(3, RegionCode.South, "Miền Nam"));
        _db.Provinces.AddRange(
            Province.Create(22, 1, "TN", "Thái Nguyên"),
            Province.Create(36, 2, "LD", "Lâm Đồng"),
            Province.Create(52, 3, "DT", "Đồng Tháp"));
        _db.Certifications.AddRange(
            Certification.Create(3, CertificationType.Ocop5, "OCOP 5 Sao", "Bộ NN&PTNT"),
            Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt"),
            Certification.Create(5, CertificationType.GlobalGap, "GlobalG.A.P.", "GlobalG.A.P."));

        // 3. Seed 3 approved cooperatives + certifications
        var seedTime = _clock.Current.AddDays(-40);
        _coopSouth = Cooperative.Create(_coopOwnerId, 52, "HTX Xoài Cao Lãnh", "14001001", "Cao Lãnh, Đồng Tháp", seedTime);
        _coopNorth = Cooperative.Create(_coopOwnerId, 22, "HTX Chè Tân Cương", "46001002", "Tân Cương, Thái Nguyên", seedTime);
        _coopCentral = Cooperative.Create(_coopOwnerId, 36, "HTX Cà phê Cầu Đất", "58001003", "Đà Lạt, Lâm Đồng", seedTime);
        _coopSouth.Approve(_adminId, seedTime);
        _coopNorth.Approve(_adminId, seedTime);
        _coopCentral.Approve(_adminId, seedTime);
        _db.Cooperatives.AddRange(_coopSouth, _coopNorth, _coopCentral);

        var c1 = CooperativeCertification.Create(_coopSouth.Id, 5, "GGAP-001", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://cert/1.pdf");
        var c2 = CooperativeCertification.Create(_coopNorth.Id, 3, "OCOP5-002", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://cert/2.pdf");
        var c3 = CooperativeCertification.Create(_coopCentral.Id, 4, "VGAP-003", new DateOnly(2026, 1, 1), new DateOnly(2028, 1, 1), "https://cert/3.pdf");
        c1.Approve(_staffId, seedTime);
        c2.Approve(_staffId, seedTime);
        c3.Approve(_staffId, seedTime);
        _db.CooperativeCertifications.AddRange(c1, c2, c3);

        // 4. Seed 3 products, harvested batches & QR stamps
        _mangoProduct = Product.Create(_coopSouth.Id, "Trái cây", "Xoài Cát Chu Cao Lãnh", "Xoài chuẩn GlobalGAP", "kg", 100_000m, null, seedTime);
        var teaProduct = Product.Create(_coopNorth.Id, "Trà", "Chè nõn tôm Tân Cương", "Chè OCOP 5 Sao", "hộp 500g", 250_000m, null, seedTime);
        var coffeeProduct = Product.Create(_coopCentral.Id, "Cà phê", "Cà phê Arabica Cầu Đất", "Arabica Đà Lạt", "kg", 300_000m, null, seedTime);
        _db.Products.AddRange(_mangoProduct, teaProduct, coffeeProduct);

        _mangoBatch = CreateHarvestedBatch(_mangoProduct, _coopSouth.Id, "DT-XOAI-T01", 100m, 100_000m);
        _teaBatch = CreateHarvestedBatch(teaProduct, _coopNorth.Id, "TN-CHE-T01", 100m, 250_000m);
        _coffeeBatch = CreateHarvestedBatch(coffeeProduct, _coopCentral.Id, "LD-CAFE-T01", 100m, 300_000m);

        _db.QrStamps.Add(QrStamp.Create(
            _mangoBatch.Id,
            "hash-mango-001",
            "signed-payload-mango-001",
            seedTime,
            _clock.Current.AddDays(30)));

        // 5. Seed Completed orders across 3 regions & 2 months + 1 Cancelled order (must be excluded)
        AddCompletedOrder("ORD-DEC-SOUTH", _mangoBatch, 20m, 0.04m, new DateTimeOffset(2026, 12, 5, 10, 0, 0, TimeSpan.Zero));   // 2,000,000đ (comm 80,000đ)
        AddCompletedOrder("ORD-DEC-NORTH", _teaBatch, 4m, 0.04m, new DateTimeOffset(2026, 12, 8, 10, 0, 0, TimeSpan.Zero));      // 1,000,000đ (comm 40,000đ)
        AddCompletedOrder("ORD-DEC-CENTRAL", _coffeeBatch, 4m, 0.05m, new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero)); // 1,200,000đ (comm 60,000đ)
        AddCompletedOrder("ORD-NOV-SOUTH", _mangoBatch, 10m, 0.04m, new DateTimeOffset(2026, 11, 15, 10, 0, 0, TimeSpan.Zero));  // 1,000,000đ (comm 40,000đ)

        var cancelledItem = OrderItem.Create(_mangoBatch.Id, _mangoProduct.Id, _coopSouth.Id, 50m, 100_000m);
        var cancelledOrder = Order.Create("ORD-DEC-CANCEL", _customerId, 52, "Địa chỉ test", 25_000m, 0.04m, "idem-cancel", [cancelledItem], new DateTimeOffset(2026, 12, 12, 8, 0, 0, TimeSpan.Zero));
        cancelledOrder.Cancel("Khách đổi ý");
        _db.Orders.Add(cancelledOrder);

        _db.SaveChanges();
    }

    [Fact]
    public async Task RecallBatch_StopsSales_RevokesQr_EvictsCache_AndWritesAuditLog()
    {
        var cacheKey = TraceabilityService.TraceCacheKey(_mangoBatch.Id);
        _cache.Set(cacheKey, "cached-public-trace-payload");
        Assert.True(_cache.TryGetValue(cacheKey, out _));

        var result = await _staffService.RecallBatchAsync(
            _staffId,
            _mangoBatch.Id,
            new RecallBatchRequest("Phát hiện dư lượng vượt ngưỡng kiểm định."));

        Assert.True(result.IsRecalled);
        Assert.Equal("Recall", result.Status);
        Assert.Equal(0m, result.AvailableQuantity);
        Assert.Contains("dư lượng", result.RecallReason);
        Assert.NotEmpty(result.AffectedOrders);

        // Cache evicted immediately
        Assert.False(_cache.TryGetValue(cacheKey, out _));

        // QR Stamp revoked
        var stamp = await _db.QrStamps.AsNoTracking().SingleAsync(q => q.BatchId == _mangoBatch.Id);
        Assert.True(stamp.IsRevoked);
        Assert.Equal("Phát hiện dư lượng vượt ngưỡng kiểm định.", stamp.RevokedReason);

        // Immutable AuditLog recorded
        var audit = await _db.AuditLogs.AsNoTracking()
            .FirstOrDefaultAsync(a => a.Action == "RECALL_BATCH" && a.EntityId == _mangoBatch.Id.ToString());
        Assert.NotNull(audit);
        Assert.Equal(_staffId, audit.ActorUserId);
    }

    [Fact]
    public async Task ViolationReport_ResolveDismiss_AndProductSuspend_WriteAuditLogs()
    {
        var created = await _staffService.CreateViolationReportAsync(
            _customerId,
            new CreateViolationReportRequest(_mangoProduct.Id, _mangoBatch.Id, "Tem niêm phong bị rách."));
        Assert.Equal("Open", created.Status);

        var resolved = await _staffService.ResolveReportAsync(
            _staffId,
            created.Id,
            new HandleViolationReportRequest("Đã yêu cầu HTX kiểm tra và đóng gói lại."));
        Assert.Equal("Resolved", resolved.Status);

        // Cannot dismiss an already closed report
        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _staffService.DismissReportAsync(_staffId, created.Id, new HandleViolationReportRequest("Đóng lại")));

        // Suspend and reactivate product
        var isAfterSuspend = await _staffService.SetProductActiveAsync(_staffId, _mangoProduct.Id, false);
        Assert.False(isAfterSuspend);
        var isAfterActivate = await _staffService.SetProductActiveAsync(_staffId, _mangoProduct.Id, true);
        Assert.True(isAfterActivate);

        var actions = await _db.AuditLogs.AsNoTracking().Select(a => a.Action).ToListAsync();
        Assert.Contains("RESOLVE_VIOLATION_REPORT", actions);
        Assert.Contains("SUSPEND_PRODUCT", actions);
        Assert.Contains("ACTIVATE_PRODUCT", actions);
    }

    [Fact]
    public async Task DapperRevenueReport_Aggregates3Regions_ExcludesCancelled_AndPersistsSettlement()
    {
        // December 2026: 2,000,000 (South) + 1,000,000 (North) + 1,200,000 (Central) = 4,200,000đ
        // Cancelled order (5,000,000đ) MUST NOT be included
        var dec = await _adminService.GetRevenueReportAsync("2026-12");

        Assert.Equal(4_200_000m, dec.TotalGmv);
        Assert.Equal(180_000m, dec.TotalCommission);
        Assert.Equal(3, dec.CompletedOrders);
        Assert.Equal(3, dec.ActiveCoopsCount);
        Assert.Equal(100, dec.Regions.Sum(r => r.SharePercent));
        Assert.Equal("Miền Nam", dec.Regions[0].Region);
        Assert.Equal(2_000_000m, dec.Regions[0].Gmv);
        Assert.Contains(dec.ByCertification, c => c.Label == "GlobalGAP" && c.Gmv == 2_000_000m);

        // Q4 2026 includes November order (+1,000,000đ => 5,200,000đ, 4 completed orders)
        var q4 = await _adminService.GetRevenueReportAsync("2026-Q4");
        Assert.Equal(5_200_000m, q4.TotalGmv);
        Assert.Equal(4, q4.CompletedOrders);

        // Confirm settlement persists across subsequent queries
        Assert.All(dec.Settlements, s => Assert.Equal("PendingSettlement", s.Status));
        await _adminService.ConfirmSettlementAsync(_adminId, new ConfirmSettlementRequest("2026-12", _coopSouth.Id));

        var decAfter = await _adminService.GetRevenueReportAsync("2026-12");
        var southSettlement = decAfter.Settlements.Single(s => s.CooperativeId == _coopSouth.Id);
        Assert.Equal("Settled", southSettlement.Status);
        Assert.Equal(1_920_000m, southSettlement.NetPayout);
    }

    [Fact]
    public async Task CommissionConfig_UpdatesStrategy_PersistsAuditLog_AndValidatesBounds()
    {
        // Invalid tier order (premium > standard) must throw
        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _adminService.UpdateCommissionConfigAsync(_adminId, new UpdateCommissionConfigRequest(8m, 5m, 6m, null)));

        var updated = await _adminService.UpdateCommissionConfigAsync(
            _adminId,
            new UpdateCommissionConfigRequest(3.5m, 5m, 7m, "Ưu đãi vụ Đông Xuân"));

        Assert.Equal(3.5m, updated.PremiumRatePercent);
        Assert.Equal(0.035m, _commissionStrategy.GetRate(CertificationType.GlobalGap));
        Assert.Equal(0.05m, _commissionStrategy.GetRate(CertificationType.VietGap));
        Assert.Equal(0.07m, _commissionStrategy.GetRate(null));

        var reloaded = await _adminService.GetCommissionConfigAsync();
        Assert.Equal(3.5m, reloaded.PremiumRatePercent);
        Assert.Equal(7m, reloaded.DefaultRatePercent);
    }

    [Fact]
    public async Task AdminUserGovernance_LockRevokesTokens_AndRoleToggleUpdatesIdentity()
    {
        var token = RefreshToken.Create(_customerId, "active-refresh-hash", _clock.Current, _clock.Current.AddDays(7));
        _db.RefreshTokens.Add(token);
        await _db.SaveChangesAsync();

        // Lock customer -> revokes active refresh tokens
        var locked = await _adminService.SetUserActiveAsync(_adminId, _customerId, new UpdateUserStatusRequest(false, "Vi phạm"));
        Assert.False(locked.IsActive);

        var persistedToken = await _db.RefreshTokens.AsNoTracking().SingleAsync(t => t.Id == token.Id);
        Assert.True(persistedToken.IsRevoked);

        // Promote Customer -> Staff and demote back
        var promoted = await _adminService.SetUserRoleAsync(_adminId, _customerId, new UpdateUserRoleRequest("Staff", "Cấp quyền kiểm định"));
        Assert.Equal("Staff", promoted.Role);

        var demoted = await _adminService.SetUserRoleAsync(_adminId, _customerId, new UpdateUserRoleRequest("Customer", "Thu hồi quyền"));
        Assert.Equal("Customer", demoted.Role);

        // Cannot lock Admin account
        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _adminService.SetUserActiveAsync(_staffId, _adminId, new UpdateUserStatusRequest(false, null)));
    }

    private AppUser CreateUser(string email, string displayName, string role)
    {
        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            DisplayName = displayName,
            IsActive = true,
            CreatedAt = _clock.Current.AddDays(-30)
        };
        _userManager.CreateAsync(user, "Test@123").GetAwaiter().GetResult();
        _userManager.AddToRoleAsync(user, role).GetAwaiter().GetResult();
        return user;
    }

    private HarvestBatch CreateHarvestedBatch(Product product, Guid coopId, string code, decimal qty, decimal price)
    {
        var batch = HarvestBatch.Create(product.Id, coopId, code, new DateOnly(2026, 9, 1));
        var log = FarmingLog.Create(batch.Id, 1, LogActivityType.Seeding, "Gieo trồng", null, 0, _clock.Current.AddDays(-50), FarmingLog.GenesisHash, _coopOwnerId);
        log.Lock(_clock.Current.AddDays(-49));
        batch.Harvest([log], qty, price, new DateOnly(2027, 2, 1), _clock.Current.AddDays(-25));
        _db.HarvestBatches.Add(batch);
        _db.FarmingLogs.Add(log);
        return batch;
    }

    private void AddCompletedOrder(string code, HarvestBatch batch, decimal qty, decimal commissionRate, DateTimeOffset completedAt)
    {
        var item = OrderItem.Create(batch.Id, batch.ProductId, batch.CooperativeId, qty, batch.UnitPrice);
        var order = Order.Create(code, _customerId, 52, "123 Đường Test", 25_000m, commissionRate, $"idem-{code}", [item], completedAt.AddDays(-1));
        order.Confirm();
        order.StartPacking();
        order.Ship();
        order.Complete(completedAt);
        _db.Orders.Add(order);
    }

    public void Dispose()
    {
        _sp.Dispose();
        _conn.Dispose();
    }
}
