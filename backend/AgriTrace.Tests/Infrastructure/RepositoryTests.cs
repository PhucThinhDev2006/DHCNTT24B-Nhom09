using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Tests.Infrastructure;

public sealed class RepositoryTests : IDisposable
{
    private static readonly DateTimeOffset Now = new(2026, 10, 15, 8, 0, 0, TimeSpan.Zero);
    private readonly SqliteConnection _connection;
    private readonly AgriTraceDbContext _db;
    public RepositoryTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<AgriTraceDbContext>()
            .UseSqlite(_connection)
            .Options;
        _db = new AgriTraceDbContext(options);
        _db.Database.EnsureCreated();
    }
    private async Task<(AppUser User, Cooperative Coop, Product Product, HarvestBatch Batch)> SeedGraphAsync()
    {
        var region = Region.Create(3, RegionCode.South, "Miền Nam");
        var province = Province.Create(52, 3, "DT", "Đồng Tháp");
        var certType = Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt");
        var user = new AppUser { Id = Guid.NewGuid(), UserName = "u@test.vn", Email = "u@test.vn", DisplayName = "Test" };
        _db.Regions.Add(region);
        _db.Provinces.Add(province);
        _db.Certifications.Add(certType);
        _db.Users.Add(user);

        var coop = Cooperative.Create(user.Id, 52, "HTX Đồng Tháp", "1400999888", "Cao Lãnh", Now);
        coop.Approve(user.Id, Now);
        _db.Cooperatives.Add(coop);

        var product = Product.Create(coop.Id, "Trái cây", "Xoài Cát Chu", "Đặc sản", "kg", 75_000m, null, Now);
        _db.Products.Add(product);

        var batch = HarvestBatch.Create(product.Id, coop.Id, "DT-XOAI-TEST", new DateOnly(2026, 8, 1));
        _db.HarvestBatches.Add(batch);
        await _db.SaveChangesAsync();

        return (user, coop, product, batch);
    }

    [Fact]
    public async Task CooperativeRepository_HasValidCertificationAsync_ShouldRespectExpiryDate()
    {
        var (user, coop, _, _) = await SeedGraphAsync();
        var repo = new CooperativeRepository(_db);
        Assert.False(await repo.HasValidCertificationAsync(coop.Id, Now));

        var cert = CooperativeCertification.Create(coop.Id, 4, "VG-001", new DateOnly(2026, 1, 1), new DateOnly(2026, 12, 31), "https://a.vn/c.pdf");
        cert.Approve(user.Id, Now);
        _db.CooperativeCertifications.Add(cert);
        await _db.SaveChangesAsync();

        Assert.True(await repo.HasValidCertificationAsync(coop.Id, Now));
        Assert.False(await repo.HasValidCertificationAsync(coop.Id, new DateTimeOffset(2027, 1, 5, 0, 0, 0, TimeSpan.Zero)));
    }

    [Fact]
    public async Task HarvestBatchRepository_GetLogsAndLastLog_ShouldReturnOrderedSequence()
    {
        var (user, _, _, batch) = await SeedGraphAsync();
        var repo = new HarvestBatchRepository(_db);
        var uow = new EfUnitOfWork(_db);

        var log1 = FarmingLog.Create(batch.Id, 1, LogActivityType.Seeding, "Gieo giống", null, 0, Now.AddDays(-20), FarmingLog.GenesisHash, user.Id);
        var log2 = FarmingLog.Create(batch.Id, 2, LogActivityType.Irrigation, "Tưới nước", null, 0, Now.AddDays(-10), log1.CurrentHash, user.Id);
        await repo.AddLogAsync(log2);
        await repo.AddLogAsync(log1);
        await uow.SaveChangesAsync();

        var logs = await repo.GetLogsByBatchIdAsync(batch.Id);
        var last = await repo.GetLastLogAsync(batch.Id);

        Assert.Equal([1, 2], logs.Select(l => l.SequenceNo).ToArray());
        Assert.Equal(log2.Id, last!.Id);
    }

    [Fact]
    public async Task OrderRepository_GetWithItemsAndDuplicateIdempotencyKey_ShouldWork()
    {
        var (user, coop, product, batch) = await SeedGraphAsync();
        var repo = new OrderRepository(_db);
        var uow = new EfUnitOfWork(_db);

        var order1 = Order.Create("ORD-01", user.Id, 52, "Cao Lãnh", 20_000m, 0.05m, "idem-unique-1",
            [OrderItem.Create(batch.Id, product.Id, coop.Id, 2m, 75_000m)], Now);
        await repo.AddAsync(order1);
        await uow.SaveChangesAsync();

        var loaded = await repo.GetByIdempotencyKeyAsync("idem-unique-1");
        Assert.NotNull(loaded);
        Assert.Single(loaded!.Items);

        // Chặn trùng IdempotencyKey ở mức UNIQUE INDEX của DB
        var dupOrder = Order.Create("ORD-02", user.Id, 52, "Cao Lãnh", 20_000m, 0.05m, "idem-unique-1",
            [OrderItem.Create(batch.Id, product.Id, coop.Id, 1m, 75_000m)], Now);
        await repo.AddAsync(dupOrder);
        await Assert.ThrowsAsync<DbUpdateException>(() => uow.SaveChangesAsync());
    }

    [Fact]
    public async Task EfUnitOfWork_ExecuteInTransactionAsync_ShouldRollbackOnError()
    {
        var uow = new EfUnitOfWork(_db);
        var region = Region.Create(1, RegionCode.North, "Miền Bắc");

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            uow.ExecuteInTransactionAsync(async ct =>
            {
                _db.Regions.Add(region);
                await uow.SaveChangesAsync(ct);
                throw new InvalidOperationException("Simulated failure");
            }));

        _db.ChangeTracker.Clear();
        Assert.Null(await _db.Regions.FindAsync(1));
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}