using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using AgriTrace.Application.Auth;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Auth;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace AgriTrace.Tests.Auth;

public sealed class AuthSecurityTests : IDisposable
{
    private readonly SqliteConnection _conn;
    private readonly ServiceProvider _sp;
    private readonly AgriTraceDbContext _db;
    private readonly IAuthService _auth;
    public AuthSecurityTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["JwtSettings:Secret"] = "UnitTest_Jwt_Secret_Key_Must_Be_At_Least_32_Chars!",
                ["JwtSettings:Issuer"] = "AgriTrace.API",
                ["JwtSettings:Audience"] = "AgriTrace.Client",
                ["JwtSettings:AccessTokenMinutes"] = "60",
                ["JwtSettings:RefreshTokenDays"] = "7"
            })
            .Build();
        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(config);
        services.AddSingleton(TimeProvider.System);
        services.AddLogging();
        services.AddDbContext<AgriTraceDbContext>(o => o.UseSqlite(_conn));
        services.AddScoped<IPasswordHasher<AppUser>, Argon2PasswordHasher>();
        services.AddIdentityCore<AppUser>(o => o.Password.RequiredLength = 8)
            .AddRoles<AppRole>()
            .AddEntityFrameworkStores<AgriTraceDbContext>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        _sp = services.BuildServiceProvider();
        _db = _sp.GetRequiredService<AgriTraceDbContext>();
        _db.Database.EnsureCreated();
        var roleMgr = _sp.GetRequiredService<RoleManager<AppRole>>();
        foreach (var r in new[] { Roles.Admin, Roles.Staff, Roles.Cooperative, Roles.Customer })
        {
            roleMgr.CreateAsync(new AppRole(r)).GetAwaiter().GetResult();
        }
        _auth = _sp.GetRequiredService<IAuthService>();
    }

    [Fact]
    public void Argon2PasswordHasher_ShouldUseUniqueSalt_AndVerifyCorrectly()
    {
        var hasher = new Argon2PasswordHasher();
        var user = new AppUser { Email = "a@b.vn" };
        var h1 = hasher.HashPassword(user, "Secret@123");
        var h2 = hasher.HashPassword(user, "Secret@123");
        Assert.StartsWith("argon2id$", h1);
        Assert.NotEqual(h1, h2); // Salt 16 byte khác nhau mỗi lần băm
        Assert.Equal(PasswordVerificationResult.Success, hasher.VerifyHashedPassword(user, h1, "Secret@123"));
        Assert.Equal(PasswordVerificationResult.Failed, hasher.VerifyHashedPassword(user, h1, "Wrong@123"));
        Assert.Equal(PasswordVerificationResult.Failed, hasher.VerifyHashedPassword(user, "corrupted-hash", "Secret@123"));
    }

    [Theory]
    [InlineData("Admin")]
    [InlineData("Staff")]
    public async Task Register_ShouldRejectSelfRegistration_ForPrivilegedRoles(string forbiddenRole)
    {
        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            _auth.RegisterAsync(new RegisterRequest("hack@test.vn", "Pass@1234", "Hacker", forbiddenRole)));
        Assert.Equal("INVALID_REGISTER_ROLE", ex.ErrorCode);
    }

    [Fact]
    public async Task RegisterAndLogin_ShouldHashWithArgon2_AndIssueJwtWithRoleAndPermissions()
    {
        var reg = await _auth.RegisterAsync(new RegisterRequest("coop@dt.vn", "Coop@1234", "HTX Xoài", Roles.Cooperative));
        var storedUser = await _db.Users.FirstAsync(u => u.Email == "coop@dt.vn");
        Assert.StartsWith("argon2id$", storedUser.PasswordHash);
        var login = await _auth.LoginAsync(new LoginRequest("coop@dt.vn", "Coop@1234"));
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(login.AccessToken);
        Assert.Equal(Roles.Cooperative, jwt.Claims.First(c => c.Type == ClaimTypes.Role).Value);
        Assert.Contains(jwt.Claims, c => c.Type == AppClaims.Permission && c.Value == AppClaims.QrIssue);
        Assert.NotEqual(reg.RefreshToken, login.RefreshToken);
    }

    [Fact]
    public async Task Refresh_ShouldRotateToken_AndRevokeAllSessions_OnTokenReuse()
    {
        var first = await _auth.RegisterAsync(new RegisterRequest("user@dt.vn", "User@1234", "Khách A", Roles.Customer));

        // 1. Rotation hợp lệ: tạo cặp token mới, thu hồi token cũ
        var rotated = await _auth.RefreshAsync(new RefreshRequest(first.RefreshToken));
        Assert.NotEqual(first.RefreshToken, rotated.RefreshToken);

        // 2. Kẻ gian dùng lại token cũ đã thu hồi → hệ thống thu hồi TOÀN BỘ phiên của user!
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _auth.RefreshAsync(new RefreshRequest(first.RefreshToken)));

        // Token mới của nạn nhân cũng đã bị vô hiệu hóa để bảo vệ tài khoản
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _auth.RefreshAsync(new RefreshRequest(rotated.RefreshToken)));
    }

    [Fact]
    public async Task Logout_ShouldRevokeRefreshToken()
    {
        var login = await _auth.RegisterAsync(new RegisterRequest("out@dt.vn", "User@1234", "Khách B", Roles.Customer));
        await _auth.LogoutAsync(new RefreshRequest(login.RefreshToken));
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _auth.RefreshAsync(new RefreshRequest(login.RefreshToken)));
    }
    public void Dispose()
    {
        _sp.Dispose();
        _conn.Dispose();
    }
}