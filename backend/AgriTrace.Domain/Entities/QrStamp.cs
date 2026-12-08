using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class QrStamp
{
    public Guid Id { get; private set; }
    public Guid BatchId { get; private set; }
    public string TokenHash { get; private set; } = string.Empty;
    public string SignedPayload { get; private set; } = string.Empty;
    public DateTimeOffset IssuedAt { get; private set; }
    public DateTimeOffset ExpiresAt { get; private set; }
    public bool IsRevoked { get; private set; }
    public string? RevokedReason { get; private set; }
    public long ScanCount { get; private set; }
    private QrStamp() {}
    public static QrStamp Create(Guid batchId, string tokenHash, string signedPayload, DateTimeOffset issuedAt, DateTimeOffset expiresAt)
    {
        if (string.IsNullOrWhiteSpace(tokenHash) || string.IsNullOrWhiteSpace(signedPayload))
        {
            throw new BusinessRuleException("QR token hash and signed payload are required.", "INVALID_QR_PAYLOAD");
        }
        if (expiresAt <= issuedAt)
        {
            throw new BusinessRuleException("QR expiration must be after issue time.", "INVALID_QR_EXPIRY");
        }
        return new QrStamp
        {
            Id = Guid.NewGuid(),
            BatchId = batchId,
            TokenHash = tokenHash,
            SignedPayload = signedPayload,
            IssuedAt = issuedAt,
            ExpiresAt = expiresAt,
            IsRevoked = false,
            ScanCount = 0
        };
    }
    public bool IsValidAt(DateTimeOffset now) => !IsRevoked && now <= ExpiresAt;
    public void Revoke(string reason)
    {
        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new BusinessRuleException("Revocation reason is required.", "REVOKE_REASON_REQUIRED");
        }
        IsRevoked = true;
        RevokedReason = reason.Trim();
    }
    public void IncrementScanCount() => ScanCount++;
}

public sealed class QrScanLog
{
    public Guid Id { get; private set; }
    public Guid QrStampId { get; private set; }
    public DateTimeOffset ScannedAt { get; private set; }
    public string? IpHash { get; private set; }
    public string? UserAgent { get; private set; }
    private QrScanLog() {}

    public static QrScanLog Create(Guid qrStampId, DateTimeOffset scannedAt, string? ipHash, string? userAgent) => new()
        {
            Id = Guid.NewGuid(),
            QrStampId = qrStampId,
            ScannedAt = scannedAt,
            IpHash = ipHash,
            UserAgent = userAgent?.Length > 256 ? userAgent[..256] : userAgent
        };
}