using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using AgriTrace.Application.Traceability;
using Microsoft.Extensions.Configuration;

namespace AgriTrace.Infrastructure.Auth;

/// <summary>
/// Payload QR = base64url(json{batchId, batchCode, issuedAt, expiresAt}) + "." + base64url(HMAC-SHA256).
/// Ký bằng QrSettings:Secret (fallback JwtSettings:Secret), xác thực bằng FixedTimeEquals chống Timing Attack.
/// </summary>
public sealed class QrTokenService(IConfiguration config, TimeProvider clock) : IQrTokenService
{
    private sealed record QrBody(Guid BatchId, string BatchCode, long IssuedAt, long ExpiresAt);

    private byte[] GetSecretBytes()
    {
        var secret = config["QrSettings:Secret"] ?? config["JwtSettings:Secret"]
            ?? throw new InvalidOperationException("QrSettings:Secret is not configured.");
        return Encoding.UTF8.GetBytes(secret);
    }

    public QrGeneratedToken Generate(Guid batchId, string batchCode, DateTimeOffset expiresAt)
    {
        var issuedAt = clock.GetUtcNow();
        var bodyObj = new QrBody(batchId, batchCode, issuedAt.ToUnixTimeSeconds(), expiresAt.ToUnixTimeSeconds());
        var bodyB64 = Base64UrlEncode(JsonSerializer.SerializeToUtf8Bytes(bodyObj));
        var sigB64 = Base64UrlEncode(ComputeHmac(bodyB64));
        var signedPayload = $"{bodyB64}.{sigB64}";
        return new QrGeneratedToken(signedPayload, HashPayload(signedPayload), issuedAt, expiresAt);
    }

    public QrValidationStatus Validate(string signedPayload, out Guid batchId, out DateTimeOffset expiresAt)
    {
        batchId = Guid.Empty;
        expiresAt = DateTimeOffset.MinValue;
        if (string.IsNullOrWhiteSpace(signedPayload))
        {
            return QrValidationStatus.Invalid;
        }
        var parts = signedPayload.Split('.');
        if (parts.Length != 2)
        {
            return QrValidationStatus.Invalid;
        }
        try
        {
            // Kiểm tra chữ ký HMAC TRƯỚC khi parse JSON (chống Timing Attack & payload rác)
            var actualSig = Base64UrlDecode(parts[1]);
            var expectedSig = ComputeHmac(parts[0]);
            if (actualSig.Length != expectedSig.Length || !CryptographicOperations.FixedTimeEquals(actualSig, expectedSig))
            {
                return QrValidationStatus.Invalid;
            }
            var body = JsonSerializer.Deserialize<QrBody>(Base64UrlDecode(parts[0]));
            if (body is null || body.BatchId == Guid.Empty) 
            {
                return QrValidationStatus.Invalid;
            }
            batchId = body.BatchId;
            expiresAt = DateTimeOffset.FromUnixTimeSeconds(body.ExpiresAt);
            return clock.GetUtcNow() > expiresAt ? QrValidationStatus.Expired : QrValidationStatus.Valid;
        }
        catch
        {
            return QrValidationStatus.Invalid;
        }
    }

    public string HashPayload(string signedPayload) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(signedPayload)));

    private byte[] ComputeHmac(string bodyB64) =>
        HMACSHA256.HashData(GetSecretBytes(), Encoding.UTF8.GetBytes(bodyB64));

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] Base64UrlDecode(string s)
    {
        var padded = s.Replace('-', '+').Replace('_', '/');
        padded = (padded.Length % 4) switch { 2 => padded + "==", 3 => padded + "=", _ => padded };
        return Convert.FromBase64String(padded);
    }
}