namespace AgriTrace.Domain.Entities;

public static class Roles
{
    public const string Admin = "Admin";
    public const string Staff = "Staff";
    public const string Cooperative = "Cooperative";
    public const string Customer = "Customer";
}

public static class AppClaims
{
    public const string Permission = "permission";
    public const string CertVerify = "cert.verify";
    public const string BatchRecall = "batch.recall";
    public const string QrIssue = "qr.issue";
    public const string RevenueExport = "revenue.export";
}

public sealed class RefreshToken
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string TokenHash { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset ExpiresAt { get; private set; }
    public DateTimeOffset? RevokedAt { get; private set; }
    public string? ReplacedByHash { get; private set; }
    public bool IsRevoked => RevokedAt.HasValue;
    public bool IsActiveAt(DateTimeOffset now) => !IsRevoked && now < ExpiresAt;
    private RefreshToken() { }

    public static RefreshToken Create(Guid userId, string tokenHash, DateTimeOffset createdAt, DateTimeOffset expiresAt) =>
        new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TokenHash = tokenHash,
            CreatedAt = createdAt,
            ExpiresAt = expiresAt
        };
    public void Revoke(DateTimeOffset now, string? replacedByHash = null)
    {
        if (IsRevoked) return;
        RevokedAt = now;
        ReplacedByHash = replacedByHash;
    }
}