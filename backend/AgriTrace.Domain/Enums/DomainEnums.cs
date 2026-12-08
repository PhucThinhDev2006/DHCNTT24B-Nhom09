namespace AgriTrace.Domain.Enums;

public enum RegionCode
{
    North = 1,
    Central = 2,
    South = 3
}
public enum CertificationType
{
    Ocop3 = 1,
    Ocop4 = 2,
    Ocop5 = 3,
    VietGap = 4,
    GlobalGap = 5,
    Organic = 6,
}
public enum VerificationStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2,
    Expired = 3
}
public enum BatchStatus
{
    Growing = 0,
    Harvested = 1,
    SoldOut = 2,
    Expired = 3,
    Recall = 4
}
public enum LogActivityType
{
    Seeding = 1,
    Fertilizing = 2,
    PesticideApplication = 3, // Bắt buộc kiểm tra QuarantineDays trước khi thu hoạch
    Irrigation = 4,
    Inspection = 5,
    HarvestPrep = 6
}
public enum OrderStatus
{
    Pending = 0,
    Confirmed = 1,
    Packing = 2,
    Shipping = 3,
    Completed = 4,
    Cancelled = 5
}
public enum ReportStatus
{
    Open = 0,
    Resolved = 1,
    Dismissed = 2
}