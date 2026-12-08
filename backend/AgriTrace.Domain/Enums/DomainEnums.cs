namespace AgriTrace.Domain.Enums;

/// <summary> Vùng địa lý </summary>
public enum RegionCode
{
    North = 1, // Bắc
    Central = 2, // Trung
    South = 3 // Nam
}
/// <summary> Loại chứng nhận </summary>
public enum CertificationType
{
    Ocop3 = 1, // Sản phẩm OCOP 3 sao
    Ocop4 = 2, // Sản phẩm OCOP 4 sao
    Ocop5 = 3, // Sản phẩm OCOP 5 sao
    VietGap = 4, // Sản phẩm chuẩn nông nghiệp tốt Việt Nam
    GlobalGap = 5, // Sản phẩm chuẩn nông nghiệp tốt Quốc tế
    Organic = 6, // Sản phẩm đạt chuẩn nông sản hữu cơ
}
/// <summary> Trạng thái thẩm định </summary>
public enum VerificationStatus
{
    Pending = 0, // Mới nộp, chờ Staff kiểm tra
    Approved = 1, // Hợp lệ
    Rejected = 2, // Từ chối có lý do
    Expired = 3 // Quá ngày ExpiryDate
}
/// <summary> Vòng đời lô thu hoạch </summary>
public enum BatchStatus
{
    Growing = 0, // Đang canh tác, được ghi nhật ký. Nhưng chưa được bán
    Harvested = 1, // Đã qua cách ly PHI và chốt nhật ký. Được mở bán có tem QR
    SoldOut = 2, // AvailableQuantity == 0, đã bán hết
    Expired = 3, // Quán hạn sử dụng ExpiryDate
    Recall = 4 // Staff/Admin thu hồi khẩn cấp, ngừng bán và hiện cảnh báo đỏ khi quét QR
}
/// <summary> Loại hoạt động trong nhật ký canh tác </summary>
public enum LogActivityType
{
    Seeding = 1, // Gieo trồng
    Fertilizing = 2, // Bón phân
    PesticideApplication = 3, // Phun thuốc BVTV. Bắt buộc kiểm tra QuarantineDays trước khi thu hoạch
    Irrigation = 4, // Tưới tiêu
    Inspection = 5, // Kiểm tra
    HarvestPrep = 6 // Chuẩn bị thu hoạch
}
/// <summary> Vòng đời đơn hàng </summary>
public enum OrderStatus
{
    Pending = 0,
    Confirmed = 1,
    Packing = 2,
    Shipping = 3,
    Completed = 4, // Chỉ khi Completed khách mới được viết Review và hệ thống mới tính vào doanh thu đối soát HTX.
    Cancelled = 5 // Chỉ hủy trước khi giao (Pending/Cònirmed)
}
/// <summary> Vòng đời Báo cáo vi phạm </summary>
public enum ReportStatus
{
    Open = 0, // Mới gửi, chờ Staff xem xét
    Resolved = 1, // Xác nhận có vi phạm và đã xử lý
    Dismissed = 2 // Bác bỏ do không đủ cơ sở
}