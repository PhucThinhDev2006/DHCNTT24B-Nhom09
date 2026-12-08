using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Certification
{
    public int Id { get; private set; }
    public CertificationType Type { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string IssuingAuthority { get; private set; } = string.Empty;
    private Certification() {}
    public static Certification Create(int id, CertificationType type, string name, string issuingAuthority)
    {
        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(issuingAuthority))
        {
            throw new BusinessRuleException("Certification name and issuing authority are required.", "INVALID_CERTIFICATION");
        }
        return new Certification
        {
            Id = id,
            Type = type,
            Name = name.Trim(),
            IssuingAuthority = issuingAuthority.Trim()
        };
    }
}

public sealed class CooperativeCertification
{
    public Guid Id { get; private set; }
    public Guid CooperativeId { get; private set; }
    public int CertificationId { get; private set; }
    public string CertificateNumber { get; private set; } = string.Empty;
    public DateOnly IssuedDate { get; private set; }
    public DateOnly ExpiryDate { get; private set; }
    public string EvidenceUrl { get; private set; } = string.Empty;
    public VerificationStatus Status { get; private set; }
    public string? RejectionReason { get; private set; }
    public Guid? ReviewedBy { get; private set; }
    public DateTimeOffset? ReviewedAt { get; private set; }
    private CooperativeCertification() {}

    public static CooperativeCertification Create(
        Guid cooperativeId, int certificationId, string certificateNumber,
        DateOnly issuedDate, DateOnly expiryDate, string evidenceUrl)
    {
        if (string.IsNullOrWhiteSpace(certificateNumber))
        {
            throw new BusinessRuleException("Certificate number is required.", "INVALID_CERT_NUMBER");
        }
        if (expiryDate <= issuedDate)
        {
            throw new BusinessRuleException("Expiry date must be after issued date.", "INVALID_CERT_DATES");
        }
        if (string.IsNullOrWhiteSpace(evidenceUrl))
        {
            throw new BusinessRuleException("Evidence URL is required.", "EVIDENCE_REQUIRED");
        }
        return new CooperativeCertification
        {
            Id = Guid.NewGuid(),
            CooperativeId = cooperativeId,
            CertificationId = certificationId,
            CertificateNumber = certificateNumber.Trim().ToUpperInvariant(),
            IssuedDate = issuedDate,
            ExpiryDate = expiryDate,
            EvidenceUrl = evidenceUrl.Trim(),
            Status = VerificationStatus.Pending
        };
    }
    public bool IsValidAt(DateTimeOffset now) =>
        Status == VerificationStatus.Approved && DateOnly.FromDateTime(now.UtcDateTime) <= ExpiryDate;
    public void Approve(Guid reviewerId, DateTimeOffset now)
    {
        if (DateOnly.FromDateTime(now.UtcDateTime) > ExpiryDate)
        {
            throw new BusinessRuleException("Cannot approve an expired certificate.", "CERT_EXPIRED");
        }
        Status = VerificationStatus.Approved;
        RejectionReason = null;
        ReviewedBy = reviewerId;
        ReviewedAt = now;
    }
    public void Reject(Guid reviewerId, string reason, DateTimeOffset now)
    {
        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new BusinessRuleException("Rejection reason is required.", "REJECTION_REASON_REQUIRED");
        }
        Status = VerificationStatus.Rejected;
        RejectionReason = reason.Trim();
        ReviewedBy = reviewerId;
        ReviewedAt = now;
    }
    public void MarkExpired(DateTimeOffset now)
    {
        if (Status == VerificationStatus.Approved && DateOnly.FromDateTime(now.UtcDateTime) > ExpiryDate)
        {
            Status = VerificationStatus.Expired;
        }
    }
}