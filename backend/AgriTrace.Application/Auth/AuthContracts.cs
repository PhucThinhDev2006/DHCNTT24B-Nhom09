namespace AgriTrace.Application.Auth;

public sealed record RegisterRequest(string Email, string Password, string DisplayName, string Role = "Customer");
public sealed record LoginRequest(string Email, string Password);
public sealed record RefreshRequest(string RefreshToken);
public sealed record AuthResponse(string AccessToken, string RefreshToken, DateTimeOffset ExpiresAt, string Role, string DisplayName);

public interface IJwtTokenService
{
    (string Token, DateTimeOffset ExpiresAt) CreateAccessToken(
        Guid userId, string email, string displayName,
        IEnumerable<string> roles, IEnumerable<string> permissions);
    string GenerateRefreshToken();
    string HashToken(string rawToken);
}

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest req, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest req, CancellationToken ct = default);
    Task<AuthResponse> RefreshAsync(RefreshRequest req, CancellationToken ct = default);
    Task LogoutAsync(RefreshRequest req, CancellationToken ct = default);
}