using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace AgriTrace.Infrastructure.Persistence;

public class EfRepository<T>(AgriTraceDbContext db) : IRepository<T> where T : class
{
    protected readonly AgriTraceDbContext Db = db;
    public async Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        await Db.Set<T>().FindAsync([id], ct);
    public async Task AddAsync(T entity, CancellationToken ct = default) =>
        await Db.Set<T>().AddAsync(entity, ct);
    public void Update(T entity) => Db.Set<T>().Update(entity);
    public void Remove(T entity) => Db.Set<T>().Remove(entity);
}

public sealed class CooperativeRepository(AgriTraceDbContext db)
    : EfRepository<Cooperative>(db), ICooperativeRepository
{
    public Task<Cooperative?> GetByOwnerUserIdAsync(Guid ownerUserId, CancellationToken ct = default) =>
        Db.Cooperatives.FirstOrDefaultAsync(c => c.OwnerUserId == ownerUserId, ct);

    public Task<bool> ExistsByTaxCodeAsync(string taxCode, CancellationToken ct = default) =>
        Db.Cooperatives.AnyAsync(c => c.TaxCode == taxCode.Trim(), ct);

    public Task<bool> HasValidCertificationAsync(Guid cooperativeId, DateTimeOffset now, CancellationToken ct = default)
    {
        var today = DateOnly.FromDateTime(now.UtcDateTime);
        return Db.CooperativeCertifications.AnyAsync(
            c => c.CooperativeId == cooperativeId
                && c.Status == VerificationStatus.Approved
                && c.ExpiryDate >= today, ct);
    }
}

public sealed class HarvestBatchRepository(AgriTraceDbContext db) : EfRepository<HarvestBatch>(db), IHarvestBatchRepository
{
    public Task<HarvestBatch?> GetByCodeAsync(string batchCode, CancellationToken ct = default) =>
        Db.HarvestBatches.FirstOrDefaultAsync(b => b.BatchCode == batchCode.Trim().ToUpperInvariant(), ct);
    public async Task<IReadOnlyList<FarmingLog>> GetLogsByBatchIdAsync(Guid batchId, CancellationToken ct = default) =>
        await Db.FarmingLogs
            .Where(l => l.BatchId == batchId)
            .OrderBy(l => l.SequenceNo)
            .ToListAsync(ct);
    public Task<FarmingLog?> GetLastLogAsync(Guid batchId, CancellationToken ct = default) =>
        Db.FarmingLogs
            .Where(l => l.BatchId == batchId)
            .OrderByDescending(l => l.SequenceNo)
            .FirstOrDefaultAsync(ct);
    public async Task AddLogAsync(FarmingLog log, CancellationToken ct = default) =>
        await Db.FarmingLogs.AddAsync(log, ct);
    public async Task<IReadOnlyList<HarvestBatch>> GetExpiredBatchesAsync(DateTimeOffset now, CancellationToken ct = default)
    {
        var today = DateOnly.FromDateTime(now.UtcDateTime);
        return await Db.HarvestBatches
            .Where(b => b.Status == BatchStatus.Harvested && b.ExpiryDate.HasValue && b.ExpiryDate.Value < today)
            .ToListAsync(ct);
    }
}

public sealed class QrStampRepository(AgriTraceDbContext db) : EfRepository<QrStamp>(db), IQrStampRepository
{
    public Task<QrStamp?> GetByBatchIdAsync(Guid batchId, CancellationToken ct = default) =>
        Db.QrStamps.FirstOrDefaultAsync(q => q.BatchId == batchId, ct);
    public Task<QrStamp?> GetByTokenHashAsync(string tokenHash, CancellationToken ct = default) =>
        Db.QrStamps.FirstOrDefaultAsync(q => q.TokenHash == tokenHash, ct);
    public async Task AddScanLogAsync(QrScanLog scanLog, CancellationToken ct = default) =>
        await Db.QrScanLogs.AddAsync(scanLog, ct);
}

public sealed class OrderRepository(AgriTraceDbContext db) : EfRepository<Order>(db), IOrderRepository
{
    public Task<Order?> GetWithItemsAsync(Guid orderId, CancellationToken ct = default) =>
        Db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == orderId, ct);
    public Task<Order?> GetByIdempotencyKeyAsync(string idempotencyKey, CancellationToken ct = default) =>
        Db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.IdempotencyKey == idempotencyKey.Trim(), ct);
    public async Task<IReadOnlyList<Order>> GetExpiredPendingOrdersAsync(DateTimeOffset now, CancellationToken ct = default) =>
        await Db.Orders
            .Include(o => o.Items)
            .Where(o => o.Status == OrderStatus.Pending && o.ExpiresAt < now)
            .ToListAsync(ct);
    public Task<bool> HasCompletedOrderItemAsync(Guid customerId, Guid orderItemId, CancellationToken ct = default) =>
        Db.Orders.AnyAsync(
            o => o.CustomerId == customerId
                && o.Status == OrderStatus.Completed
                && o.Items.Any(i => i.Id == orderItemId), ct);
}

public sealed class EfUnitOfWork(AgriTraceDbContext db) : IUnitOfWork
{
    public Task<int> SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> action, CancellationToken ct = default)
    {
        var strategy = db.Database.CreateExecutionStrategy();
        await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await db.Database.BeginTransactionAsync(ct);
            await action(ct);
            await tx.CommitAsync(ct);
        });
    }
}

public static class PersistenceServiceCollectionExtensions
{
    public static IServiceCollection AddPersistenceRepositories(this IServiceCollection services)
    {
        services.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
        services.AddScoped<ICooperativeRepository, CooperativeRepository>();
        services.AddScoped<IHarvestBatchRepository, HarvestBatchRepository>();
        services.AddScoped<IQrStampRepository, QrStampRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IUnitOfWork, EfUnitOfWork>();
        return services;
    }
}