using System.Text;
using System.Threading.RateLimiting;
using AgriTrace.Application.Admin;
using AgriTrace.Application.Assistant;
using AgriTrace.Application.Operations;
using AgriTrace.Application.Storage;
using AgriTrace.Application.Traceability;
using AgriTrace.Application.Cooperatives;
using AgriTrace.Infrastructure.Services;
using AgriTrace.Infrastructure.Storage;
using AgriTrace.API.Middleware;
using AgriTrace.Application.Auth;
using AgriTrace.Domain.Entities;
using AgriTrace.Infrastructure.Auth;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Application.Commerce; 
using AgriTrace.Infrastructure.BackgroundJobs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// 1. Serilog structured logging
builder.Host.UseSerilog((ctx, cfg) => cfg
    .ReadFrom.Configuration(ctx.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console());

// 2. Database & Repositories
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddDbContext<AgriTraceDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddPersistenceRepositories();

// 3. ASP.NET Core Identity + Argon2id Password Hasher
builder.Services.AddScoped<IPasswordHasher<AppUser>, Argon2PasswordHasher>();
builder.Services.AddIdentityCore<AppUser>(opt =>
{
    opt.Password.RequiredLength = 8;
    opt.Password.RequireDigit = true;
    opt.Password.RequireUppercase = true;
    opt.User.RequireUniqueEmail = true;
})
.AddRoles<AppRole>()
.AddEntityFrameworkStores<AgriTraceDbContext>();

builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();

// 4. JWT Authentication
var jwtSecret = builder.Configuration["JwtSettings:Secret"]
    ?? throw new InvalidOperationException("JwtSettings:Secret is required.");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["JwtSettings:Issuer"] ?? "AgriTrace.API",
            ValidAudience = builder.Configuration["JwtSettings:Audience"] ?? "AgriTrace.Client",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ClockSkew = TimeSpan.FromSeconds(30)
        };
    });

// 5. Authorization Policies (4 vai trò + Claims)
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("AdminOnly", p => p.RequireRole(Roles.Admin))
    .AddPolicy("StaffOrAdmin", p => p.RequireRole(Roles.Staff, Roles.Admin))
    .AddPolicy("CanVerifyCert", p => p.RequireClaim(AppClaims.Permission, AppClaims.CertVerify))
    .AddPolicy("CanRecallBatch", p => p.RequireClaim(AppClaims.Permission, AppClaims.BatchRecall))
    .AddPolicy("CanIssueQr", p => p.RequireClaim(AppClaims.Permission, AppClaims.QrIssue))
    .AddPolicy("CanExportRevenue", p => p.RequireClaim(AppClaims.Permission, AppClaims.RevenueExport));

// 6. Rate Limiting (429 cho Auth & Order) + CORS cho Frontend
builder.Services.AddRateLimiter(opt =>
{
    opt.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    opt.OnRejected = async (context, ct) =>
    {
        var retryAfterSeconds = 60;
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            retryAfterSeconds = Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds));
        }

        context.HttpContext.Response.Headers.RetryAfter = retryAfterSeconds.ToString();
        context.HttpContext.Response.ContentType = "application/problem+json; charset=utf-8";

        await context.HttpContext.Response.WriteAsJsonAsync(new
        {
            title = "Too Many Requests",
            status = StatusCodes.Status429TooManyRequests,
            errorCode = "RATE_LIMITED",
            detail = $"Bạn thao tác quá nhanh. Vui lòng thử lại sau {retryAfterSeconds} giây.",
            retryAfterSeconds
        }, ct);
    };

    opt.AddFixedWindowLimiter("auth", o => { o.PermitLimit = 20; o.Window = TimeSpan.FromMinutes(1); });
    opt.AddFixedWindowLimiter("order", o => { o.PermitLimit = 10; o.Window = TimeSpan.FromMinutes(1); });
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:5173"];
builder.Services.AddCors(opt => opt.AddPolicy("Frontend", p =>
    p.WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()
        .WithExposedHeaders("Retry-After")));

// 7. ProblemDetails + Controllers + Swagger JWT
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "AgriTrace API", Version = "v1" });
    var scheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Dán Access Token vào đây (không cần gõ chữ Bearer).",
        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
    };
    c.AddSecurityDefinition("Bearer", scheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement { [scheme] = [] });
});

builder.Services.AddScoped<ICooperativeService, CooperativeService>();

builder.Services.AddMemoryCache();

builder.Services.AddScoped<IQrTokenService, QrTokenService>();

builder.Services.AddScoped<ITraceabilityService, TraceabilityService>();

builder.Services.AddSingleton<IShippingFeeStrategy, RegionalShippingFeeStrategy>();
builder.Services.AddSingleton<ICommissionStrategy, CertificationCommissionStrategy>();

builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IStaffOperationsService, StaffOperationsService>();
builder.Services.AddScoped<IAdminService, AdminService>();
builder.Services.Configure<GeminiOptions>(builder.Configuration.GetSection(GeminiOptions.SectionName));
builder.Services.AddHttpClient<IProductAssistantService, ProductAssistantService>();

var webRootPath = builder.Environment.WebRootPath
    ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(webRootPath);
builder.Services.AddSingleton<IFileStorageService>(_ => new LocalFileStorageService(webRootPath));

builder.Services.AddHostedService<ExpirationCleanupWorker>();

var app = builder.Build();

// Tự động áp dụng Migration & nạp dữ liệu mẫu (3 miền, 63 tỉnh, 6 HTX, 15 SP & 4 tài khoản Argon2id)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AgriTraceDbContext>();
    if (db.Database.IsNpgsql())
    {
        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(app.Services);
    }
}

app.UseExceptionHandler();
app.UseSerilogRequestLogging();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(webRootPath)
});
app.UseCors("Frontend");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();



app.MapGet("/healthz", () => Results.Ok(new { status = "healthy", utc = DateTimeOffset.UtcNow })).AllowAnonymous();
app.MapControllers();

app.Run();

public partial class Program;
