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
    IReadOnlyList<string> Certifications, double AverageRating, int ReviewCount);

public sealed record SellableBatchDto(
    Guid BatchId, string BatchCode, decimal AvailableQuantity, decimal UnitPrice,
    DateTimeOffset? HarvestedAt, DateOnly? ExpiryDate, string? QrSignedPayload);

public sealed record ProductDetailDto(
    Guid ProductId, string Name, string Category, string Description, string Unit, decimal BasePrice, string? MetadataJson,
    Guid CooperativeId, string CooperativeName, string ProvinceName, string RegionName,
    IReadOnlyList<string> Certifications, IReadOnlyList<SellableBatchDto> AvailableBatches,
    double AverageRating, int ReviewCount);