namespace AgriTrace.Application.Cooperatives;

public sealed record CreateCooperativeRequest(int ProvinceId, string Name, string TaxCode, string Address);
public sealed record UpdateCooperativeRequest(int ProvinceId, string Name, string Address);
public sealed record SubmitCertificationRequest(int CertificationId, string CertificateNumber, DateOnly IssuedDate, DateOnly ExpiryDate, string EvidenceUrl);

public sealed record CooperativeDto(
    Guid Id, Guid OwnerUserId, int ProvinceId, string Name, string TaxCode,
    string Address, string Status, string? RejectionReason, DateTimeOffset CreatedAt);

public sealed record CooperativeCertificationDto(
    Guid Id, Guid CooperativeId, int CertificationId, string CertificateNumber,
    DateOnly IssuedDate, DateOnly ExpiryDate, string EvidenceUrl, string Status, string? RejectionReason);
public sealed record ReviewDecisionRequest(bool Approve, string? Reason = null);

public interface ICooperativeService
{
    Task<CooperativeDto> RegisterAsync(Guid ownerUserId, CreateCooperativeRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<CooperativeDto>> GetMineAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<CooperativeDto> UpdateAsync(Guid ownerUserId, Guid cooperativeId, UpdateCooperativeRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<CooperativeCertificationDto>> GetMyCertificationsAsync(Guid ownerUserId, CancellationToken ct = default);
    Task<CooperativeCertificationDto> SubmitCertificationAsync(Guid ownerUserId, Guid cooperativeId, SubmitCertificationRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<CooperativeDto>> GetPendingCooperativesAsync(CancellationToken ct = default);
    Task<CooperativeDto> ReviewCooperativeAsync(Guid reviewerId, Guid cooperativeId, ReviewDecisionRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<CooperativeCertificationDto>> GetPendingCertificationsAsync(CancellationToken ct = default);
    Task<CooperativeCertificationDto> ReviewCertificationAsync(Guid reviewerId, Guid certId, ReviewDecisionRequest req, CancellationToken ct = default);
}