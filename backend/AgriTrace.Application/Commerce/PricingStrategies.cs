using AgriTrace.Domain.Enums;

namespace AgriTrace.Application.Commerce;

/// <summary>Strategy tính phí vận chuyển theo khoảng cách 3 miền Bắc – Trung – Nam.</summary>
public interface IShippingFeeStrategy
{
    decimal Calculate(RegionCode originRegion, RegionCode destinationRegion, decimal subtotal);
}

/// <summary>Strategy tính tỷ lệ hoa hồng nền tảng ưu đãi theo hạng chứng nhận nông sản.</summary>
public interface ICommissionStrategy
{
    decimal GetRate(CertificationType? highestCertification);
}

public sealed class RegionalShippingFeeStrategy : IShippingFeeStrategy
{
    public const decimal FreeShippingThreshold = 500_000m;
    public const decimal SameRegionFee = 25_000m;
    public const decimal AdjacentRegionFee = 40_000m;     // Bắc <-> Trung hoặc Trung <-> Nam
    public const decimal CrossCountryRegionFee = 55_000m; // Bắc <-> Nam

    public decimal Calculate(RegionCode originRegion, RegionCode destinationRegion, decimal subtotal)
    {
        if (subtotal >= FreeShippingThreshold)
        {
            return 0m;
        }
        var distance = Math.Abs((int)originRegion - (int)destinationRegion);
        return distance switch
        {
            0 => SameRegionFee,
            1 => AdjacentRegionFee,
            _ => CrossCountryRegionFee
        };
    }
}

public sealed class CertificationCommissionStrategy : ICommissionStrategy
{
    public decimal GetRate(CertificationType? highestCertification) => highestCertification switch
    {
        CertificationType.Ocop5 or CertificationType.GlobalGap or CertificationType.Organic => 0.04m, // Ưu đãi 4%
        CertificationType.Ocop4 or CertificationType.VietGap => 0.05m,                                // Chuẩn 5%
        _ => 0.06m                                                                                    // Mặc định 6%
    };
}