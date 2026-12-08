using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Region
{
    public int Id { get; private set; }
    public RegionCode Code { get; private set; }
    public string Name { get; private set; } = string.Empty;
    private Region() {} // EF Core
    public static Region Create(int id, RegionCode code, string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new BusinessRuleException("Region name is required.", "INVALID_REGION_NAME");
        }
        return new Region { Id = id, Code = code, Name = name.Trim() };
    }
}
public sealed class Province
{
    public int Id { get; private set; }
    public int RegionId { get; private set; }
    public string Code { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    private Province() {}
    public static Province Create(int id, int regionId, string code, string name)
    {
        if (string.IsNullOrWhiteSpace(code) || string.IsNullOrWhiteSpace(name))
        {
            throw new BusinessRuleException("Province code and name are required.", "INVALID_PROVINCE");
        }
        return new Province
        {
            Id = id,
            RegionId = regionId,
            Code = code.Trim().ToUpperInvariant(),
            Name = name.Trim()
        };
    }
}