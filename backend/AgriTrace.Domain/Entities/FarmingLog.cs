using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class FarmingLog
{
    public const string GenesisHash = "GENESIS";
    public Guid Id { get; private set; }
    public Guid BatchId { get; private set; }
    public int SequenceNo { get; private set; }
    public LogActivityType ActivityType { get; private set; }
    public string Description { get; private set; } = string.Empty;
    public string? MaterialName { get; private set; }
    public int QuarantineDays { get; private set; }
    public DateTimeOffset OccurredAt { get; private set; }
    public bool IsLocked { get; private set; }
    public DateTimeOffset? LockedAt { get; private set; }
    public string PreviousHash { get; private set; } = GenesisHash;
    public string CurrentHash { get; private set; } = string.Empty;
    public Guid CreatedBy { get; private set; }
    public DateTimeOffset SafeDate => OccurredAt.AddDays(QuarantineDays);
    private FarmingLog() {}
    public static FarmingLog Create(
        Guid batchId, int sequenceNo, LogActivityType activityType, string description,
        string? materialName, int quarantineDays, DateTimeOffset occurredAt,
        string previousHash, Guid createdBy)
    {
        if (sequenceNo <= 0)
        {
            throw new BusinessRuleException("Sequence number must be positive.", "INVALID_SEQUENCE");
        }
        if (string.IsNullOrWhiteSpace(description))
        {
            throw new BusinessRuleException("Log description is required.", "INVALID_DESCRIPTION");
        }
        if (quarantineDays < 0)
        {
            throw new BusinessRuleException("Quarantine days cannot be negative.", "INVALID_QUARANTINE_DAYS");
        }
        if (activityType == LogActivityType.PesticideApplication && (string.IsNullOrWhiteSpace(materialName) || quarantineDays <= 0))
        {
            throw new BusinessRuleException("Pesticide application requires material name and positive quarantine days.", "PESTICIDE_PHI_REQUIRED");
        }
        var log = new FarmingLog
        {
            Id = Guid.NewGuid(),
            BatchId = batchId,
            SequenceNo = sequenceNo,
            ActivityType = activityType,
            Description = description.Trim(),
            MaterialName = string.IsNullOrWhiteSpace(materialName) ? null : materialName.Trim(),
            QuarantineDays = quarantineDays,
            OccurredAt = occurredAt,
            IsLocked = false,
            PreviousHash = string.IsNullOrWhiteSpace(previousHash) ? GenesisHash : previousHash,
            CreatedBy = createdBy
        };
        log.CurrentHash = log.ComputeHash();
        return log;
    }
    public void UpdateContent(string description, string? materialName, int quarantineDays)
    {
        if (IsLocked)
        {
            throw new BusinessRuleException("Locked farming log cannot be modified.", "LOG_LOCKED");
        }
        if (string.IsNullOrWhiteSpace(description))
        {
            throw new BusinessRuleException("Log description is required.", "INVALID_DESCRIPTION");
        }
        if (quarantineDays < 0)
        {
            throw new BusinessRuleException("Quarantine days cannot be negative.", "INVALID_QUARANTINE_DAYS");
        }
        if (ActivityType == LogActivityType.PesticideApplication && (string.IsNullOrWhiteSpace(materialName) || quarantineDays <= 0))
        {
            throw new BusinessRuleException("Pesticide application requires material name and positive quarantine days.", "PESTICIDE_PHI_REQUIRED");
        }
        Description = description.Trim();
        MaterialName = string.IsNullOrWhiteSpace(materialName) ? null : materialName.Trim();
        QuarantineDays = quarantineDays;
        CurrentHash = ComputeHash();
    }
    public void Lock(DateTimeOffset now)
    {
        if (IsLocked)
        {
            return;
        }
        IsLocked = true;
        LockedAt = now;
        CurrentHash = ComputeHash();
    }
    public string ComputeHash()
    {
        var raw = string.Join('|',
            PreviousHash,
            BatchId.ToString("N"),
            SequenceNo.ToString(CultureInfo.InvariantCulture),
            ActivityType.ToString(),
            Description,
            MaterialName ?? string.Empty,
            QuarantineDays.ToString(CultureInfo.InvariantCulture),
            OccurredAt.ToUniversalTime().ToString("O", CultureInfo.InvariantCulture));
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(raw));
        return Convert.ToHexStringLower(bytes);
    }
    public bool VerifyIntegrity(string expectedPreviousHash) => PreviousHash == expectedPreviousHash && CurrentHash == ComputeHash();
}