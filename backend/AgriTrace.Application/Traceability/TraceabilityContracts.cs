using AgriTrace.Domain.Enums;

namespace AgriTrace.Application.Traceability;

public enum QrValidationStatus
{
    Valid = 0,
    Expired = 1,
    Invalid = 2
}
public sealed record CreateProductRequest(Guid CooperativeId, string Category, string Name, string Description, string Unit, decimal BasePrice, string? MetadataJson = null);
public sealed record UpdateProductRequest(string Name, string Description, decimal BasePrice, string? MetadataJson = null);
public sealed record CreateBatchRequest(Guid ProductId, string BatchCode, DateOnly PlantingDate, string? MetadataJson = null);

public sealed record ProductDto(Guid Id, Guid CooperativeId, string Category, string Name, string Description, string Unit, decimal BasePrice, string? MetadataJson, bool IsActive);


public sealed record HarvestBatchDto(
    Guid Id, Guid ProductId, Guid CooperativeId, string BatchCode, DateOnly PlantingDate,
    DateTimeOffset? SafeHarvestDate, DateTimeOffset? HarvestedAt, DateOnly? ExpiryDate,
    decimal InitialQuantity, decimal AvailableQuantity, decimal UnitPrice, string Status, string? RecallReason);

public sealed record CreateFarmingLogRequest(
    LogActivityType ActivityType, string Description, string? MaterialName,
    int QuarantineDays, DateTimeOffset OccurredAt);

public sealed record UpdateFarmingLogRequest(string Description, string? MaterialName, int QuarantineDays);

public sealed record FarmingLogDto(
    Guid Id, Guid BatchId, int SequenceNo, string ActivityType, string Description,
    string? MaterialName, int QuarantineDays, DateTimeOffset OccurredAt, DateTimeOffset SafeDate,
    bool IsLocked, DateTimeOffset? LockedAt, string PreviousHash, string CurrentHash);

public sealed record QrGeneratedToken(string SignedPayload, string TokenHash, DateTimeOffset IssuedAt, DateTimeOffset ExpiresAt);
public sealed record HarvestBatchRequest(decimal ActualQuantity, decimal UnitPrice, DateOnly ExpiryDate, DateTimeOffset? HarvestAt = null);
public sealed record QrStampDto(Guid Id, Guid BatchId, string SignedPayload, DateTimeOffset IssuedAt, DateTimeOffset ExpiresAt, bool IsRevoked, string? RevokedReason, long ScanCount);
public sealed record HarvestResultDto(HarvestBatchDto Batch, QrStampDto QrStamp);

public sealed record PublicTraceDto(
    string BatchCode, string ProductName, string ProductCategory, string Unit,
    string CooperativeName, string ProvinceName, string RegionName,
    IReadOnlyList<string> ValidCertifications,
    DateOnly PlantingDate, DateTimeOffset? SafeHarvestDate, DateTimeOffset? HarvestedAt, DateOnly? ExpiryDate,
    string Status, bool IsSignatureValid, bool IsExpired, bool IsRecalled, string? RecallReason,
    bool IsHashChainIntact, long ScanCount, IReadOnlyList<FarmingLogDto> Logs);
public interface ITraceabilityService
{
    Task<ProductDto> CreateProductAsync(Guid ownerUserId, CreateProductRequest req, CancellationToken ct = default);
    Task<ProductDto> UpdateProductAsync(Guid ownerUserId, Guid productId, UpdateProductRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<ProductDto>> GetMyProductsAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<HarvestBatchDto> CreateBatchAsync(Guid ownerUserId, CreateBatchRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<HarvestBatchDto>> GetMyBatchesAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<FarmingLogDto> AddLogAsync(Guid ownerUserId, Guid batchId, CreateFarmingLogRequest req, CancellationToken ct = default);
    Task<FarmingLogDto> UpdateLogAsync(Guid ownerUserId, Guid batchId, Guid logId, UpdateFarmingLogRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<FarmingLogDto>> LockLogsAsync(Guid ownerUserId, Guid batchId, CancellationToken ct = default);
    Task<IReadOnlyList<FarmingLogDto>> GetBatchLogsAsync(Guid ownerUserId, Guid batchId, CancellationToken ct = default);
    Task<HarvestResultDto> HarvestBatchAsync(Guid ownerUserId, Guid batchId, HarvestBatchRequest req, CancellationToken ct = default);
    Task<PublicTraceDto> TraceByTokenAsync(string signedPayload, string? clientIp, string? userAgent, CancellationToken ct = default);
}

public interface IQrTokenService
{
    QrGeneratedToken Generate(Guid batchId, string batchCode, DateTimeOffset expiresAt);
    QrValidationStatus Validate(string signedPayload, out Guid batchId, out DateTimeOffset expiresAt);
    string HashPayload(string signedPayload);
}