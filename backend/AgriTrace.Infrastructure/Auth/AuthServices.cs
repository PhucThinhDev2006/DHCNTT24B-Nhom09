using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using AgriTrace.Application.Auth;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace AgriTrace.Infrastructure.Auth;

public sealed class JwtTokenService(IConfiguration config, TimeProvider clock) : IJwtTokenService
{
    public (string Token, DateTimeOffset ExpiresAt) CreateAccessToken(
        Guid userId, string email, string displayName,
        IEnumerable<string> roles, IEnumerable<string> permissions)
    {
        var secret = config["JwtSettings:Secret"]
            ?? throw new InvalidOperationException("JwtSettings:Secret is not configured.");
        var issuer = config["JwtSettings:Issuer"] ?? "AgriTrace.API";
        var audience = config["JwtSettings:Audience"] ?? "AgriTrace.Client";
        var minutes = int.TryParse(config["JwtSettings:AccessTokenMinutes"], out var m) ? m : 60;
        var now = clock.GetUtcNow();
        var expiresAt = now.AddMinutes(minutes);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new(JwtRegisteredClaimNames.Email, email),
            new(ClaimTypes.NameIdentifier, userId.ToString()),
            new(ClaimTypes.Name, displayName),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N"))
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));
        claims.AddRange(permissions.Select(p => new Claim(AppClaims.Permission, p)));
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var jwt = new JwtSecurityToken(issuer, audience, claims, now.UtcDateTime, expiresAt.UtcDateTime, creds);
        return (new JwtSecurityTokenHandler().WriteToken(jwt), expiresAt);
    }

    public string GenerateRefreshToken() =>
        Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
            .TrimEnd('=').Replace('+', '-').Replace('/', '_');

    public string HashToken(string rawToken) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(rawToken)));
}

public sealed class AuthService(
    UserManager<AppUser> userMgr,
    AgriTraceDbContext db,
    IJwtTokenService jwt,
    IConfiguration config,
    TimeProvider clock) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest req, CancellationToken ct = default)
    {
        var role = string.IsNullOrWhiteSpace(req.Role) ? Roles.Customer : req.Role.Trim();
        if (role is not (Roles.Customer or Roles.Cooperative))
        {
            throw new BusinessRuleException("Self-registration is only allowed for Customer or Cooperative.", "INVALID_REGISTER_ROLE");
        }
        var email = req.Email.Trim().ToLowerInvariant();
        if (await userMgr.FindByEmailAsync(email) is not null)
        {
            throw new ConflictException($"Email '{email}' is already registered.", "EMAIL_EXISTS");
        }
        var user = new AppUser
        {
            UserName = email,
            Email = email,
            DisplayName = req.DisplayName.Trim(),
            CreatedAt = clock.GetUtcNow()
        };
        var created = await userMgr.CreateAsync(user, req.Password);
        if (!created.Succeeded)
        {
            throw new BusinessRuleException(string.Join("; ", created.Errors.Select(e => e.Description)), "REGISTER_FAILED");

        }
        await userMgr.AddToRoleAsync(user, role);
        return await IssueTokenPairAsync(user, [role], ct);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req, CancellationToken ct = default)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var user = await userMgr.FindByEmailAsync(email);
        if (user is null || !user.IsActive || !await userMgr.CheckPasswordAsync(user, req.Password))
        {
            throw new UnauthorizedAccessException("Invalid email or password.");
        }
        var roles = await userMgr.GetRolesAsync(user);
        return await IssueTokenPairAsync(user, roles, ct);
    }

    public async Task<AuthResponse> RefreshAsync(RefreshRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.RefreshToken))
        {
            throw new UnauthorizedAccessException("Refresh token is required.");
        }
        var now = clock.GetUtcNow();
        var hash = jwt.HashToken(req.RefreshToken.Trim());
        var existing = await db.RefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == hash, ct)
            ?? throw new UnauthorizedAccessException("Invalid refresh token.");

        // Phát hiện tái sử dụng token đã thu hồi → thu hồi toàn bộ phiên của user đó (chống đánh cắp token)
        if (existing.IsRevoked)
        {
            var activeTokens = await db.RefreshTokens
                .Where(t => t.UserId == existing.UserId && t.RevokedAt == null)
                .ToListAsync(ct);
            foreach (var t in activeTokens) 
            {
                t.Revoke(now);
            }
            await db.SaveChangesAsync(ct);
            throw new UnauthorizedAccessException("Refresh token reuse detected. All sessions revoked.");
        }
        if (!existing.IsActiveAt(now))
        {
            throw new UnauthorizedAccessException("Refresh token expired.");
        }
        var user = await userMgr.FindByIdAsync(existing.UserId.ToString());
        if (user is null || !user.IsActive)
        {
            throw new UnauthorizedAccessException("Account is inactive.");
        }
        var roles = await userMgr.GetRolesAsync(user);
        var rawNew = jwt.GenerateRefreshToken();
        var newHash = jwt.HashToken(rawNew);
        var refreshDays = int.TryParse(config["JwtSettings:RefreshTokenDays"], out var d) ? d : 7;
        existing.Revoke(now, newHash);
        db.RefreshTokens.Add(RefreshToken.Create(user.Id, newHash, now, now.AddDays(refreshDays)));
        await db.SaveChangesAsync(ct);
        var (accessToken, expiresAt) = jwt.CreateAccessToken(user.Id, user.Email!, user.DisplayName, roles, GetPermissions(roles));
        return new AuthResponse(accessToken, rawNew, expiresAt, roles.FirstOrDefault() ?? Roles.Customer, user.DisplayName);
    }

    public async Task LogoutAsync(RefreshRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.RefreshToken))
        {
            return;
        }
        var hash = jwt.HashToken(req.RefreshToken.Trim());
        var token = await db.RefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (token is not null && !token.IsRevoked)
        {
            token.Revoke(clock.GetUtcNow());
            await db.SaveChangesAsync(ct);
        }
    }

    private async Task<AuthResponse> IssueTokenPairAsync(AppUser user, IEnumerable<string> roles, CancellationToken ct)
    {
        var roleList = roles.ToList();
        var now = clock.GetUtcNow();
        var refreshDays = int.TryParse(config["JwtSettings:RefreshTokenDays"], out var d) ? d : 7;
        var rawRefresh = jwt.GenerateRefreshToken();
        var hash = jwt.HashToken(rawRefresh);
        db.RefreshTokens.Add(RefreshToken.Create(user.Id, hash, now, now.AddDays(refreshDays)));
        await db.SaveChangesAsync(ct);
        var (accessToken, expiresAt) = jwt.CreateAccessToken(user.Id, user.Email!, user.DisplayName, roleList, GetPermissions(roleList));
        return new AuthResponse(accessToken, rawRefresh, expiresAt, roleList.FirstOrDefault() ?? Roles.Customer, user.DisplayName);
    }

    private static IEnumerable<string> GetPermissions(IEnumerable<string> roles)
    {
        var perms = new HashSet<string>();
        foreach (var r in roles)
        {
            if (r == Roles.Admin)
            {
                perms.UnionWith([AppClaims.CertVerify, AppClaims.BatchRecall, AppClaims.QrIssue, AppClaims.RevenueExport]);
            }
            else if (r == Roles.Staff)
            {
                perms.UnionWith([AppClaims.CertVerify, AppClaims.BatchRecall]);
            }
            else if (r == Roles.Cooperative)
            {
                perms.Add(AppClaims.QrIssue);
            }
        }
        return perms;
    }
}