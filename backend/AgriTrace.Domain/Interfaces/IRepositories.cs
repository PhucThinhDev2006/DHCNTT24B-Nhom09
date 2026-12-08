using AgriTrace.Domain.Entities;

namespace AgriTrace.Domain.Interfaces;

public interface IRepository<T> where T : class
{
    Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddAsync(T entity, CancellationToken ct = default);
    void Update(T entity);
    void Remove(T entity);
}

public interface ICooperativeRepository : IRepository<Cooperative>
{
    Task<Cooperative?> GetByOwnerUserIdAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<bool> ExistsByTaxCodeAsync(string taxCode, CancellationToken ct = default);
    Task<bool> HasValidCertificationAsync(Guid cooperativeId, DateTimeOffset now, CancellationToken ct = default);
}

public interface IHarvestBatchRepository : IRepository<HarvestBatch>
{
    Task<HarvestBatch?> GetByCodeAsync(string batchCode, CancellationToken ct = default);
    Task<IReadOnlyList<FarmingLog>> GetLogsByBatchIdAsync(Guid batchId, CancellationToken ct = default);
    Task<FarmingLog?> GetLastLogAsync(Guid batchId, CancellationToken ct = default);
    Task AddLogAsync(FarmingLog log, CancellationToken ct = default);
    Task<IReadOnlyList<HarvestBatch>> GetExpiredBatchesAsync(DateTimeOffset now, CancellationToken ct = default);
}

public interface IQrStampRepository : IRepository<QrStamp>
{
    Task<QrStamp?> GetByBatchIdAsync(Guid batchId, CancellationToken ct = default);
    Task<QrStamp?> GetByTokenHashAsync(string tokenHash, CancellationToken ct = default);
    Task AddScanLogAsync(QrScanLog scanLog, CancellationToken ct = default);
}

public interface IOrderRepository : IRepository<Order>
{
    Task<Order?> GetWithItemsAsync(Guid orderId, CancellationToken ct = default);
    Task<Order?> GetByIdempotencyKeyAsync(string idempotencyKey, CancellationToken ct = default);
    Task<IReadOnlyList<Order>> GetExpiredPendingOrdersAsync(DateTimeOffset now, CancellationToken ct = default);
    Task<bool> HasCompletedOrderItemAsync(Guid customerId, Guid orderItemId, CancellationToken ct = default);
}

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);
    Task ExecuteInTransactionAsync(Func<CancellationToken, Task> action, CancellationToken ct = default);
}