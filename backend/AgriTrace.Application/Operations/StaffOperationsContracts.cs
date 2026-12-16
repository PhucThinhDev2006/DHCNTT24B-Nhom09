namespace AgriTrace.Application.Operations;

public sealed record StaffCooperativeItemDto(
    Guid Id,
    string Name,
    string TaxCode,
    string Address,
    string ProvinceName,
    string RegionName,
    string OwnerDisplayName,
    string Status,
    string? RejectionReason,
    DateTimeOffset CreatedAt);

public sealed record StaffCertificationItemDto(
    Guid Id,
    Guid CooperativeId,
    string CooperativeName,
    string ProvinceName,
    int CertificationId,
    string CertificationName,
    string CertificateNumber,
    DateOnly IssuedDate,
    DateOnly ExpiryDate,
    string EvidenceUrl,
    string Status,
    string? RejectionReason);

public sealed record CreateViolationReportRequest(Guid? ProductId, Guid? BatchId, string Reason);
public sealed record HandleViolationReportRequest(string ResolutionNote);
public sealed record RecallBatchRequest(string Reason);

public sealed record StaffViolationReportDto(
    Guid Id,
    string ReportCode,
    Guid? ProductId,
    string ProductName,
    bool IsProductSuspended,
    Guid? BatchId,
    string BatchCode,
    string CooperativeName,
    string ProvinceName,
    string ReporterName,
    string ReporterRole,
    string Reason,
    string Status,
    string? ResolutionNote,
    DateTimeOffset CreatedAt,
    DateTimeOffset? HandledAt);

public sealed record AffectedOrderDto(
    Guid OrderId,
    string OrderCode,
    string CustomerName,
    string CustomerEmail,
    decimal Quantity,
    string Unit,
    string OrderStatus,
    bool Notified);

public sealed record StaffRecallBatchDto(
    Guid BatchId,
    string BatchCode,
    Guid ProductId,
    string ProductName,
    string Unit,
    string CooperativeName,
    string RegionName,
    string ProvinceName,
    DateTimeOffset? HarvestedAt,
    DateOnly? ExpiryDate,
    decimal InitialQuantity,
    decimal AvailableQuantity,
    string Status,
    bool IsRecalled,
    string? RecallReason,
    IReadOnlyList<AffectedOrderDto> AffectedOrders);

public interface IStaffOperationsService
{
    Task<IReadOnlyList<StaffCooperativeItemDto>> GetCooperativesForReviewAsync(CancellationToken ct = default);
    Task<IReadOnlyList<StaffCertificationItemDto>> GetCertificationsForReviewAsync(CancellationToken ct = default);
    Task<IReadOnlyList<StaffViolationReportDto>> GetViolationReportsAsync(CancellationToken ct = default);
    Task<StaffViolationReportDto> CreateViolationReportAsync(Guid reporterUserId, CreateViolationReportRequest req, CancellationToken ct = default);
    Task<StaffViolationReportDto> ResolveReportAsync(Guid staffUserId, Guid reportId, HandleViolationReportRequest req, CancellationToken ct = default);
    Task<StaffViolationReportDto> DismissReportAsync(Guid staffUserId, Guid reportId, HandleViolationReportRequest req, CancellationToken ct = default);
    Task<bool> SetProductActiveAsync(Guid staffUserId, Guid productId, bool isActive, CancellationToken ct = default);
    Task<IReadOnlyList<StaffRecallBatchDto>> GetRecallableBatchesAsync(string? search = null, CancellationToken ct = default);
    Task<StaffRecallBatchDto> RecallBatchAsync(Guid staffUserId, Guid batchId, RecallBatchRequest req, CancellationToken ct = default);
}
