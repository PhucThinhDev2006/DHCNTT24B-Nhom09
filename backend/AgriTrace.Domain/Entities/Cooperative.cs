using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Cooperative
{
    public Guid Id { get; private set; }
    public Guid OwnerUserId { get; private set; }
    public int ProvinceId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string TaxCode { get; private set; } = string.Empty;
    public string Address { get; private set; } = string.Empty;
    public VerificationStatus Status { get; private set; }
    public string? RejectionReason { get; private set; }
    public Guid? VerifiedBy { get; private set; }
    public DateTimeOffset? VerifiedAt { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public bool IsApproved => Status == VerificationStatus.Approved;
    private Cooperative() { }
    public static Cooperative Create(Guid ownerUserId, int provinceId, string name, string taxCode, string address, DateTimeOffset now)
    {
        if (ownerUserId == Guid.Empty)
        {
            throw new BusinessRuleException("Owner is required.", "INVALID_OWNER");
        }
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new BusinessRuleException("Cooperative name is required.", "INVALID_NAME");
        }
        if (string.IsNullOrWhiteSpace(taxCode))
        {
            throw new BusinessRuleException("Tax code is required.", "INVALID_TAX_CODE");
        }
        if (string.IsNullOrWhiteSpace(address))
        {
            throw new BusinessRuleException("Address is required.", "INVALID_ADDRESS");
        }
        return new Cooperative
        {
            Id = Guid.NewGuid(),
            OwnerUserId = ownerUserId,
            ProvinceId = provinceId,
            Name = name.Trim(),
            TaxCode = taxCode.Trim(),
            Address = address.Trim(),
            Status = VerificationStatus.Pending,
            CreatedAt = now
        };
    }
    public void UpdateProfile(int provinceId, string name, string address)
    {
        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(address))
        {
            throw new BusinessRuleException("Name and address are required.", "INVALID_PROFILE");
        }
        ProvinceId = provinceId;
        Name = name.Trim();
        Address = address.Trim();
    }
    public void Approve(Guid reviewerId, DateTimeOffset now)
    {
        if (Status == VerificationStatus.Approved)
        {
            throw new BusinessRuleException("Cooperative is already approved.", "ALREADY_APPROVED");
        }
        Status = VerificationStatus.Approved;
        RejectionReason = null;
        VerifiedBy = reviewerId;
        VerifiedAt = now;
    }
    public void Reject(Guid reviewerId, string reason, DateTimeOffset now)
    {
        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new BusinessRuleException("Rejection reason is required.", "REJECTION_REASON_REQUIRED");
        }
        Status = VerificationStatus.Rejected;
        RejectionReason = reason.Trim();
        VerifiedBy = reviewerId;
        VerifiedAt = now;
    }
}