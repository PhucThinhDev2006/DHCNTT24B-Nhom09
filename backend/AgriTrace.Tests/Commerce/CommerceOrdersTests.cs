using AgriTrace.Application.Commerce;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.BackgroundJobs;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Infrastructure.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace AgriTrace.Tests.Commerce;

public sealed class CommerceOrdersTests : IDisposable
{
    private sealed class FakeClock(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Current { get; set; } = now;
        public override DateTimeOffset GetUtcNow() => Current;
    }

    private readonly FakeClock _clock = new(new DateTimeOffset(2026, 10, 20, 8, 0, 0, TimeSpan.Zero));
    private readonly SqliteConnection _conn;
    private readonly ServiceProvider _sp;
    private readonly AgriTraceDbContext _db;
    private readonly OrderService _service;
    private readonly Guid _coopOwnerId = Guid.NewGuid();
    private readonly Guid _customerA = Guid.NewGuid();
    private readonly Guid _customerB = Guid.NewGuid();
    private readonly HarvestBatch _batch;

    public CommerceOrdersTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();

        var services = new ServiceCollection();
        services.AddDbContext<AgriTraceDbContext>(o => o.UseSqlite(_conn));
        _sp = services.BuildServiceProvider();

        _db = _sp.GetRequiredService<AgriTraceDbContext>();
        _db.Database.EnsureCreated();

        // Seed địa lý (Bắc + Nam), chứng nhận VietGAP, 3 user, 1 HTX Đồng Tháp & 1 lô Xoài 10kg
        _db.Regions.AddRange(Region.Create(1, RegionCode.North, "Miền Bắc"), Region.Create(3, RegionCode.South, "Miền Nam"));
        _db.Provinces.AddRange(Province.Create(1, 1, "HN", "Hà Nội"), Province.Create(52, 3, "DT", "Đồng Tháp"));
        _db.Certifications.Add(Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt"));
        _db.Users.AddRange(
            new AppUser 
            { 
                Id = _coopOwnerId, 
                UserName = "coop@dt.vn", 
                Email = "coop@dt.vn", 
                DisplayName = "HTX Xoài" 
            },
            new AppUser 
            { 
                Id = _customerA, 
                UserName = "a@vn.com", 
                Email = "a@vn.com", 
                DisplayName = "Khách A" 
            },
            new AppUser 
            { 
                Id = _customerB, 
                UserName = "b@vn.com", 
                Email = "b@vn.com", 
                DisplayName = "Khách B" 
            });

        var coop = Cooperative.Create(_coopOwnerId, 52, "HTX Xoài Cao Lãnh", "1400777888", "Đồng Tháp", _clock.Current);
        coop.Approve(_coopOwnerId, _clock.Current);
        _db.Cooperatives.Add(coop);

        var cert = CooperativeCertification.Create(coop.Id, 4, "VG-777", new DateOnly(2026, 1, 1), new DateOnly(2027, 12, 31), "https://dt.vn/c.pdf");
        cert.Approve(_coopOwnerId, _clock.Current);
        _db.CooperativeCertifications.Add(cert);

        var product = Product.Create(coop.Id, "Trái cây", "Xoài Cát Chu", "Ngọt", "kg", 80_000m, null, _clock.Current);
        _db.Products.Add(product);

        _batch = HarvestBatch.Create(product.Id, coop.Id, "DT-XOAI-77", new DateOnly(2026, 8, 1));
        var log = FarmingLog.Create(_batch.Id, 1, LogActivityType.Seeding, "Gieo giống", null, 0, _clock.Current.AddDays(-30), FarmingLog.GenesisHash, _coopOwnerId);
        log.Lock(_clock.Current.AddDays(-29));
        _batch.Harvest([log], 10m, 80_000m, new DateOnly(2026, 12, 31), _clock.Current.AddDays(-1));
        _db.HarvestBatches.Add(_batch);
        _db.FarmingLogs.Add(log);
        _db.SaveChanges();

        _service = new OrderService(
            _db, new CooperativeRepository(_db), new HarvestBatchRepository(_db), new OrderRepository(_db),
            new EfUnitOfWork(_db), new RegionalShippingFeeStrategy(), new CertificationCommissionStrategy(), _clock);
    }

    [Fact]
    public void PricingStrategies_ShouldComputeRegionalShippingAndCertificationCommission()
    {
        var ship = new RegionalShippingFeeStrategy();
        var comm = new CertificationCommissionStrategy();

        Assert.Equal(25_000m, ship.Calculate(RegionCode.South, RegionCode.South, 160_000m));   // Nội miền
        Assert.Equal(40_000m, ship.Calculate(RegionCode.South, RegionCode.Central, 160_000m)); // Liền kề
        Assert.Equal(55_000m, ship.Calculate(RegionCode.South, RegionCode.North, 160_000m));   // Xuyên Việt
        Assert.Equal(0m, ship.Calculate(RegionCode.South, RegionCode.North, 500_000m));        // Freeship >= 500k

        Assert.Equal(0.04m, comm.GetRate(CertificationType.Ocop5));
        Assert.Equal(0.05m, comm.GetRate(CertificationType.VietGap));
        Assert.Equal(0.06m, comm.GetRate(CertificationType.Ocop3));
    }

    [Fact]
    public async Task PlaceOrder_ShouldDeductStock_AndBeIdempotentForSameKey()
    {
        var req = new PlaceOrderRequest(1, "Ba Đình, Hà Nội", [new OrderLineRequest(_batch.Id, 2m)]); // Nam -> Bắc: ship 55k

        var first = await _service.PlaceOrderAsync(_customerA, "idem-order-1", req);
        var retry = await _service.PlaceOrderAsync(_customerA, "idem-order-1", req);

        Assert.Equal(first.Id, retry.Id);
        Assert.Equal(160_000m, first.SubtotalAmount);
        Assert.Equal(55_000m, first.ShippingFee);
        Assert.Equal(8_000m, first.PlatformCommissionAmount); // 5% VietGAP
        Assert.Equal(8m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity); // Không bị trừ kho 2 lần!
    }

    [Fact]
    public async Task PlaceOrder_ShouldThrowConflict_WhenInsufficientStock()
    {
        var req = new PlaceOrderRequest(52, "Cao Lãnh", [new OrderLineRequest(_batch.Id, 20m)]);

        var ex = await Assert.ThrowsAsync<ConflictException>(() => _service.PlaceOrderAsync(_customerA, "idem-over", req));

        Assert.Equal("INSUFFICIENT_STOCK", ex.ErrorCode);
        Assert.Equal(10m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity);
    }

    [Fact]
    public async Task CancelOrder_ShouldRestoreStockToBatch()
    {
        var order = await _service.PlaceOrderAsync(_customerA, "idem-cancel",
            new PlaceOrderRequest(52, "Cao Lãnh", [new OrderLineRequest(_batch.Id, 4m)]));
        Assert.Equal(6m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity);

        var cancelled = await _service.CancelOrderAsync(_customerA, order.Id, new CancelOrderRequest("Đổi địa chỉ"));

        Assert.Equal("Cancelled", cancelled.Status);
        Assert.Equal(10m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity);
    }

    [Fact]
    public async Task AdvanceAndReview_ShouldEnforceVerifiedReviewAfterCompleted()
    {
        var order = await _service.PlaceOrderAsync(_customerA, "idem-rev",
            new PlaceOrderRequest(52, "Cao Lãnh", [new OrderLineRequest(_batch.Id, 1m)]));
        var itemId = order.Items[0].Id;

        // Chưa hoàn tất đơn → chặn đánh giá
        var ex1 = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _service.CreateReviewAsync(_customerA, new CreateReviewRequest(itemId, 5, "Ngon")));
        Assert.Equal("ONLY_COMPLETED_ORDER_CAN_REVIEW", ex1.ErrorCode);

        // Đi đủ vòng đời đơn hàng → Completed
        await _service.AdvanceStatusAsync(_coopOwnerId, order.Id, new AdvanceOrderRequest(OrderStatus.Confirmed));
        await _service.AdvanceStatusAsync(_coopOwnerId, order.Id, new AdvanceOrderRequest(OrderStatus.Packing));
        await _service.AdvanceStatusAsync(_coopOwnerId, order.Id, new AdvanceOrderRequest(OrderStatus.Shipping));
        await _service.AdvanceStatusAsync(_coopOwnerId, order.Id, new AdvanceOrderRequest(OrderStatus.Completed));

        var review = await _service.CreateReviewAsync(_customerA, new CreateReviewRequest(itemId, 5, "Xoài rất ngọt!"));
        Assert.Equal(5, review.Rating);

        // Đánh giá lần 2 cùng OrderItem → chặn trùng
        var ex2 = await Assert.ThrowsAsync<ConflictException>(() =>
            _service.CreateReviewAsync(_customerA, new CreateReviewRequest(itemId, 4, "Spam")));
        Assert.Equal("ALREADY_REVIEWED", ex2.ErrorCode);
    }

    [Fact]
    public async Task CancelOrder_ShouldThrowUnauthorized_WhenCallerIsNotOwner_IdorGuard()
    {
        var order = await _service.PlaceOrderAsync(_customerA, "idem-idor",
            new PlaceOrderRequest(52, "Cao Lãnh", [new OrderLineRequest(_batch.Id, 1m)]));

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.CancelOrderAsync(_customerB, order.Id, new CancelOrderRequest("Hack")));
    }

    [Fact]
    public async Task ExpirationCleanupWorker_ShouldAutoCancelExpiredOrderAndRestoreStock()
    {
        var order = await _service.PlaceOrderAsync(_customerA, "idem-exp",
            new PlaceOrderRequest(52, "Cao Lãnh", [new OrderLineRequest(_batch.Id, 3m)]));
        Assert.Equal(7m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity);

        // Tua đồng hồ qua 20 phút (> 15 phút thanh toán) và chạy Worker 1 lần
        _clock.Current = _clock.Current.AddMinutes(20);
        var worker = new ExpirationCleanupWorker(_sp.GetRequiredService<IServiceScopeFactory>(), _clock, NullLogger<ExpirationCleanupWorker>.Instance);
        var (cancelledOrders, _, _) = await worker.RunOnceAsync();

        Assert.Equal(1, cancelledOrders);
        _db.ChangeTracker.Clear();
        Assert.Equal(OrderStatus.Cancelled, (await _db.Orders.FindAsync(order.Id))!.Status);
        Assert.Equal(10m, (await _db.HarvestBatches.FindAsync(_batch.Id))!.AvailableQuantity);
    }

    public void Dispose()
    {
        _sp.Dispose();
        _conn.Dispose();
    }
}