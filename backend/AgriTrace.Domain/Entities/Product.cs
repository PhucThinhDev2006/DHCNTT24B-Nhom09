using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Product
{
    public Guid Id { get; private set; }
    public Guid CooperativeId { get; private set; }
    public string Category { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string Unit { get; private set; } = string.Empty; // VD: "kg", "box"
    public decimal BasePrice { get; private set; }
    public string? MetadataJson { get; private set; } // JSONB: dinh dưỡng, đặc tính vùng trồng
    public bool IsActive { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    private Product() {}
    public static Product Create(
        Guid cooperativeId, string category, string name, string description,
        string unit, decimal basePrice, string? metadataJson, DateTimeOffset now)
    {
        if (string.IsNullOrWhiteSpace(category))
        {
            throw new BusinessRuleException("Category is required.", "INVALID_CATEGORY");
        }
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new BusinessRuleException("Product name is required.", "INVALID_NAME");
        }
        if (string.IsNullOrWhiteSpace(unit))
        {
            throw new BusinessRuleException("Unit is required.", "INVALID_UNIT");
        }
        if (basePrice <= 0)
        {
            throw new BusinessRuleException("Base price must be greater than zero.", "INVALID_PRICE");
        }
        return new Product
        {
            Id = Guid.NewGuid(),
            CooperativeId = cooperativeId,
            Category = category.Trim(),
            Name = name.Trim(),
            Description = description.Trim(),
            Unit = unit.Trim(),
            BasePrice = basePrice,
            MetadataJson = metadataJson,
            IsActive = true,
            CreatedAt = now
        };
    }
    public void Update(string name, string description, decimal basePrice, string? metadataJson)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new BusinessRuleException("Product name is required.", "INVALID_NAME");
        }
        if (basePrice <= 0)
        {
            throw new BusinessRuleException("Base price must be greater than zero.", "INVALID_PRICE");
        }
        Name = name.Trim();
        Description = description.Trim();
        BasePrice = basePrice;
        MetadataJson = metadataJson;
    }
    public void Suspend() => IsActive = false;
    public void Activate() => IsActive = true;
}