namespace AgriTrace.Domain.Exceptions;

/// <summary> Lớp cha cho mọi lỗi nghiệp vụ tầng Domain - Không phụ thuộc HTTP </summary>
public abstract class DomainException(string message, string errorCode) : Exception(message)
{
    public string ErrorCode {get;} = errorCode;
}
/// <summary> Vi phạm quy tắc nghiệp vụ chưa qua cách ly PHI, sửa log đã khóa, chuyển trạng thái sai → API map HTTP 422. </summary>
public sealed class BusinessRuleException(string message, string errorCode = "BUSINESS_RULE_VIOLATION") 
    : DomainException(message, errorCode);
/// <summary> Không tìm thấy thực thể theo ID/mã → API map HTTP 404 </summary>
public sealed class NotFoundException(string entityName, object key)
    : DomainException($"{entityName} with key '{key}' was not found.", "NOT_FOUND");
/// <summary> Xung đột dữ liệu (trùng mã lô, hết tồn kho đồng thời xmin, trùng Idempotency-Key...) → API map HTTP 409. </summary>
public sealed class ConflictException(string message, string errorCode = "CONFLICT")
    : DomainException(message, errorCode);