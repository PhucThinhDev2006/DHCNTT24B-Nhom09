using System.Security.Cryptography;
using System.Text;
using AgriTrace.Infrastructure.Persistence;
using Konscious.Security.Cryptography;
using Microsoft.AspNetCore.Identity;

namespace AgriTrace.Infrastructure.Auth;

/// <summary>Băm mật khẩu bằng Argon2id kèm Salt ngẫu nhiên 16 byte, so khớp bằng FixedTimeEquals chống Timing Attack.</summary>
public sealed class Argon2PasswordHasher : IPasswordHasher<AppUser>
{
    private const int SaltSize = 16;
    private const int HashSize = 32;
    private const int Iterations = 3;
    private const int MemorySizeKb = 65536; // 64 MB
    private const int DegreeOfParallelism = 2;
    public string HashPassword(AppUser user, string password)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltSize);
        var hash = ComputeHash(password, salt);
        return $"argon2id${Iterations}${MemorySizeKb}${DegreeOfParallelism}${Convert.ToBase64String(salt)}${Convert.ToBase64String(hash)}";
    }
    public PasswordVerificationResult VerifyHashedPassword(AppUser user, string hashedPassword, string providedPassword)
    {
        var parts = hashedPassword.Split('$');
        if (parts.Length != 6 || parts[0] != "argon2id")
        {
            return PasswordVerificationResult.Failed;
        }
        try
        {
            var iter = int.Parse(parts[1]);
            var mem = int.Parse(parts[2]);
            var par = int.Parse(parts[3]);
            var salt = Convert.FromBase64String(parts[4]);
            var expected = Convert.FromBase64String(parts[5]);
            var actual = ComputeHash(providedPassword, salt, iter, mem, par, expected.Length);
            return CryptographicOperations.FixedTimeEquals(actual, expected)
                ? PasswordVerificationResult.Success
                : PasswordVerificationResult.Failed;
        }
        catch
        {
            return PasswordVerificationResult.Failed;
        }
    }
    private static byte[] ComputeHash(
        string password, byte[] salt,
        int iterations = Iterations, int memoryKb = MemorySizeKb,
        int parallelism = DegreeOfParallelism, int hashSize = HashSize)
    {
        using var argon2 = new Argon2id(Encoding.UTF8.GetBytes(password))
        {
            Salt = salt,
            Iterations = iterations,
            MemorySize = memoryKb,
            DegreeOfParallelism = parallelism
        };
        return argon2.GetBytes(hashSize);
    }
}