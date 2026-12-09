namespace AgriTrace.Application.Traceability;

public sealed record CreateProductRequest(Guid CooperativeId, string Category, string Name, string Description, string Unit, decimal BasePrice, string? MetadataJson = null);
public sealed record UpdateProductRequest(string Name, string Description, decimal BasePrice, string? MetadataJson = null);
public sealed record CreateBatchRequest(Guid ProductId, string BatchCode, DateOnly PlantingDate, string? MetadataJson = null);

public sealed record ProductDto(Guid Id, Guid CooperativeId, string Category, string Name, string Description, string Unit, decimal BasePrice, string? MetadataJson, bool IsActive);
public sealed record HarvestBatchDto(
    Guid Id, Guid ProductId, Guid CooperativeId, string BatchCode, DateOnly PlantingDate,
    DateTimeOffset? SafeHarvestDate, DateTimeOffset? HarvestedAt, DateOnly? ExpiryDate,
    decimal InitialQuantity, decimal AvailableQuantity, decimal UnitPrice, string Status, string? RecallReason);

public interface ITraceabilityService
{
    Task<ProductDto> CreateProductAsync(Guid ownerUserId, CreateProductRequest req, CancellationToken ct = default);
    Task<ProductDto> UpdateProductAsync(Guid ownerUserId, Guid productId, UpdateProductRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<ProductDto>> GetMyProductsAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<HarvestBatchDto> CreateBatchAsync(Guid ownerUserId, CreateBatchRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<HarvestBatchDto>> GetMyBatchesAsync(Guid ownerUserId, CancellationToken ct = default);
}