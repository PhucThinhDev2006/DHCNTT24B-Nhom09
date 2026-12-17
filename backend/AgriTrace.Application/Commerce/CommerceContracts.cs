using AgriTrace.Domain.Enums;

namespace AgriTrace.Application.Commerce;

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}

public sealed record ProductCatalogQuery(
    int? RegionId = null,
    int? ProvinceId = null,
    Guid? CooperativeId = null,
    CertificationType? CertType = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    string? Search = null,
    int Page = 1,
    int PageSize = 12);

public sealed record CatalogProductDto(
    Guid ProductId, string Name, string Category, string Unit, decimal MinPrice, decimal TotalAvailableQuantity,
    Guid CooperativeId, string CooperativeName, int ProvinceId, string ProvinceName, int RegionId, string RegionName,
    IReadOnlyList<string> Certifications, double AverageRating, int ReviewCount, string? PrimaryImageUrl = null);

public sealed record SellableBatchDto(
    Guid BatchId, string BatchCode, decimal AvailableQuantity, decimal UnitPrice,
    DateTimeOffset? HarvestedAt, DateOnly? ExpiryDate, string? QrSignedPayload);

public sealed record ProductDetailDto(
    Guid ProductId, string Name, string Category, string Description, string Unit, decimal BasePrice, string? MetadataJson,
    Guid CooperativeId, string CooperativeName, string ProvinceName, string RegionName,
    IReadOnlyList<string> Certifications, IReadOnlyList<SellableBatchDto> AvailableBatches,
    double AverageRating, int ReviewCount);

public sealed record OrderLineRequest(Guid BatchId, decimal Quantity);
public sealed record PlaceOrderRequest(int ShippingProvinceId, string ShippingAddress, IReadOnlyList<OrderLineRequest> Items);
public sealed record CancelOrderRequest(string? Reason = null);
public sealed record AdvanceOrderRequest(OrderStatus NextStatus);

public sealed record OrderItemDto(Guid Id, Guid BatchId, Guid ProductId, Guid CooperativeId, decimal Quantity, decimal UnitPrice, decimal LineTotal);
public sealed record OrderDto(
    Guid Id, string OrderCode, Guid CustomerId, int ShippingProvinceId, string ShippingAddress,
    decimal SubtotalAmount, decimal ShippingFee, decimal PlatformCommissionAmount, decimal TotalAmount,
    string Status, string IdempotencyKey, string? CancellationReason,
    DateTimeOffset CreatedAt, DateTimeOffset ExpiresAt, DateTimeOffset? CompletedAt,
    IReadOnlyList<OrderItemDto> Items);

public interface IOrderService
{
    Task<OrderDto> PlaceOrderAsync(Guid customerId, string idempotencyKey, PlaceOrderRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<OrderDto>> GetCustomerOrdersAsync(Guid customerId, CancellationToken ct = default);
    Task<IReadOnlyList<OrderDto>> GetCooperativeOrdersAsync(Guid coopOwnerUserId, CancellationToken ct = default);
    Task<OrderDto> GetByIdAsync(Guid callerUserId, string callerRole, Guid orderId, CancellationToken ct = default);
    Task<OrderDto> CancelOrderAsync(Guid customerId, Guid orderId, CancelOrderRequest req, CancellationToken ct = default);
    Task<OrderDto> AdvanceStatusAsync(Guid coopOwnerUserId, Guid orderId, AdvanceOrderRequest req, CancellationToken ct = default);
        Task<ReviewDto> CreateReviewAsync(Guid customerId, CreateReviewRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<ReviewDto>> GetProductReviewsAsync(Guid productId, CancellationToken ct = default);
}

public sealed record CreateReviewRequest(Guid OrderItemId, int Rating, string Comment);
public sealed record ReviewDto(Guid Id, Guid OrderItemId, Guid ProductId, string CustomerName, int Rating, string Comment, DateTimeOffset CreatedAt);