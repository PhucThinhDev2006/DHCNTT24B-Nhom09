using AgriTrace.Domain.Enums;

namespace AgriTrace.Application.Commerce;

/// <summary>Strategy tính phí vận chuyển theo khoảng cách 3 miền Bắc – Trung – Nam.</summary>
public interface IShippingFeeStrategy
{
    decimal Calculate(RegionCode originRegion, RegionCode destinationRegion, decimal subtotal);
}

public sealed record CommissionRatesSnapshot(
    decimal PremiumRate,
    decimal StandardRate,
    decimal DefaultRate);

/// <summary>Strategy tính tỷ lệ hoa hồng nền tảng ưu đãi theo hạng chứng nhận nông sản.</summary>
public interface ICommissionStrategy
{
    decimal GetRate(CertificationType? highestCertification);
    CommissionRatesSnapshot GetCurrentRates();
    void UpdateRates(decimal premiumRate, decimal standardRate, decimal defaultRate);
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
    private readonly Lock _lock = new();
    private decimal _premiumRate = 0.04m;  // Ưu đãi 4% (OCOP 5 / GlobalGAP / Hữu cơ)
    private decimal _standardRate = 0.05m; // Chuẩn 5% (OCOP 4 / VietGAP)
    private decimal _defaultRate = 0.06m;  // Mặc định 6%

    public decimal GetRate(CertificationType? highestCertification)
    {
        lock (_lock)
        {
            return highestCertification switch
            {
                CertificationType.Ocop5 or CertificationType.GlobalGap or CertificationType.Organic => _premiumRate,
                CertificationType.Ocop4 or CertificationType.VietGap => _standardRate,
                _ => _defaultRate
            };
        }
    }

    public CommissionRatesSnapshot GetCurrentRates()
    {
        lock (_lock)
        {
            return new CommissionRatesSnapshot(_premiumRate, _standardRate, _defaultRate);
        }
    }

    public void UpdateRates(decimal premiumRate, decimal standardRate, decimal defaultRate)
    {
        lock (_lock)
        {
            _premiumRate = premiumRate;
            _standardRate = standardRate;
            _defaultRate = defaultRate;
        }
    }
}