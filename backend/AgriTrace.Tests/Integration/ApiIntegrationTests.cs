using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore.Infrastructure;
using AgriTrace.Application.Auth;
using AgriTrace.Application.Commerce;
using AgriTrace.Application.Operations;
using AgriTrace.Application.Traceability;
using AgriTrace.Domain.Enums;
using AgriTrace.Infrastructure.BackgroundJobs;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;

namespace AgriTrace.Tests.Integration;

public sealed class AgriTraceWebAppFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<AgriTraceDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<AgriTraceDbContext>>();
            services.RemoveAll<AgriTraceDbContext>();
            // Tránh worker nền chạy song song khi khởi tạo SQLite In-Memory
            var worker = services.FirstOrDefault(d => d.ImplementationType == typeof(ExpirationCleanupWorker));
            if (worker is not null) services.Remove(worker);

            services.AddDbContext<AgriTraceDbContext>(opt => opt.UseSqlite(_connection));
        });
    }

    public async Task InitializeAsync()
    {
        await _connection.OpenAsync();
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AgriTraceDbContext>();
        await db.Database.EnsureCreatedAsync();
        await DbSeeder.SeedAsync(Services);
    }

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        await _connection.DisposeAsync();
    }
}

public sealed class ApiIntegrationTests(AgriTraceWebAppFactory factory) : IClassFixture<AgriTraceWebAppFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    private async Task<HttpClient> CreateAuthClientAsync(string email, string password)
    {
        var client = factory.CreateClient();
        var res = await client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, password));
        res.EnsureSuccessStatusCode();
        var auth = (await res.Content.ReadFromJsonAsync<AuthResponse>())!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        return client;
    }

    [Fact]
    public async Task Healthz_ShouldReturn200Ok()
    {
        var res = await _client.GetAsync("/healthz");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Auth_MeWithoutToken_ShouldReturn401_AndWithJwt_ShouldReturn200()
    {
        var unauth = await _client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, unauth.StatusCode);

        using var customer = await CreateAuthClientAsync("customer@agritrace.vn", "Customer@123456");
        var ok = await customer.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
    }

    [Fact]
    public async Task Rbac_CustomerCallingStaffEndpoint_ShouldReturn403()
    {
        using var customer = await CreateAuthClientAsync("customer@agritrace.vn", "Customer@123456");
        var res = await customer.GetAsync("/api/staff/batches");
        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Traceability_LockedLogAndPhiViolation_ShouldReturn422_ThenValidHarvestAndPublicQr_ShouldReturn200()
    {
        using var coop = await CreateAuthClientAsync("htx.dongthap@agritrace.vn", "Coop@123456");

        var products = (await coop.GetFromJsonAsync<List<ProductDto>>("/api/products/mine"))!;
        var batchRes = await coop.PostAsJsonAsync("/api/batches",
            new CreateBatchRequest(products[0].Id, $"DT-INT-{Guid.NewGuid():N}"[..16], new DateOnly(2026, 1, 1)));
        Assert.Equal(HttpStatusCode.Created, batchRes.StatusCode);
        var batch = (await batchRes.Content.ReadFromJsonAsync<HarvestBatchDto>())!;

        var sprayedAt = new DateTimeOffset(2026, 2, 1, 8, 0, 0, TimeSpan.Zero);
        var logRes = await coop.PostAsJsonAsync($"/api/batches/{batch.Id}/logs",
            new CreateFarmingLogRequest(LogActivityType.PesticideApplication, "Phun thuốc sinh học", "BioShield", 14, sprayedAt));
        Assert.Equal(HttpStatusCode.Created, logRes.StatusCode);
        var log = (await logRes.Content.ReadFromJsonAsync<FarmingLogDto>())!;

        var lockRes = await coop.PostAsync($"/api/batches/{batch.Id}/logs/lock", null);
        Assert.Equal(HttpStatusCode.OK, lockRes.StatusCode);

        // Sửa nhật ký đã chốt -> 422
        var tamperRes = await coop.PutAsJsonAsync($"/api/batches/{batch.Id}/logs/{log.Id}",
            new UpdateFarmingLogRequest("Sửa lén", "None", 0));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, tamperRes.StatusCode);

        // Thu hoạch sớm hơn 14 ngày cách ly (PHI) -> 422
        var earlyHarvest = await coop.PostAsJsonAsync($"/api/batches/{batch.Id}/harvest",
            new HarvestBatchRequest(100, 55_000, new DateOnly(2026, 12, 31), sprayedAt.AddDays(5)));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, earlyHarvest.StatusCode);

        // Thu hoạch đúng sau 14 ngày -> 200 + có QR công khai
        var validHarvest = await coop.PostAsJsonAsync($"/api/batches/{batch.Id}/harvest",
            new HarvestBatchRequest(100, 55_000, new DateOnly(2026, 12, 31), sprayedAt.AddDays(15)));
        Assert.Equal(HttpStatusCode.OK, validHarvest.StatusCode);
        var harvested = (await validHarvest.Content.ReadFromJsonAsync<HarvestResultDto>())!;

        // Khách vãng lai (không JWT) quét QR -> 200 & chuỗi băm toàn vẹn
        var traceRes = await _client.GetAsync($"/api/trace/{harvested.QrStamp.SignedPayload}");
        Assert.Equal(HttpStatusCode.OK, traceRes.StatusCode);
        var trace = (await traceRes.Content.ReadFromJsonAsync<PublicTraceDto>())!;
        Assert.True(trace.IsSignatureValid);
        Assert.True(trace.IsHashChainIntact);
        Assert.False(trace.IsRecalled);
    }

    [Fact]
    public async Task Orders_SameIdempotencyKey_ShouldReturnSameOrderWithoutDuplicating()
    {
        var catalog = (await _client.GetFromJsonAsync<PagedResult<CatalogProductDto>>("/api/catalog/products?pageSize=5"))!;
        var detail = (await _client.GetFromJsonAsync<ProductDetailDto>($"/api/catalog/products/{catalog.Items[0].ProductId}"))!;
        var batchId = detail.AvailableBatches[0].BatchId;

        using var customer = await CreateAuthClientAsync("customer@agritrace.vn", "Customer@123456");
        var key = $"idem-{Guid.NewGuid():N}";
        var req = new PlaceOrderRequest(52, "123 Lê Lợi, Cao Lãnh, Đồng Tháp", [new OrderLineRequest(batchId, 1)]);

        using var msg1 = new HttpRequestMessage(HttpMethod.Post, "/api/orders") { Content = JsonContent.Create(req) };
        msg1.Headers.Add("Idempotency-Key", key);
        var res1 = await customer.SendAsync(msg1);
        Assert.Equal(HttpStatusCode.Created, res1.StatusCode);
        var order1 = (await res1.Content.ReadFromJsonAsync<OrderDto>())!;

        using var msg2 = new HttpRequestMessage(HttpMethod.Post, "/api/orders") { Content = JsonContent.Create(req) };
        msg2.Headers.Add("Idempotency-Key", key);
        var res2 = await customer.SendAsync(msg2);
        Assert.Equal(HttpStatusCode.Created, res2.StatusCode);
        var order2 = (await res2.Content.ReadFromJsonAsync<OrderDto>())!;

        Assert.Equal(order1.Id, order2.Id);
    }

    [Fact]
    public async Task Staff_RecallBatch_ShouldFlipPublicQrTraceToRecalled()
    {
        var catalog = (await _client.GetFromJsonAsync<PagedResult<CatalogProductDto>>("/api/catalog/products?pageSize=5"))!;
        var detail = (await _client.GetFromJsonAsync<ProductDetailDto>($"/api/catalog/products/{catalog.Items[0].ProductId}"))!;
        var batch = detail.AvailableBatches[0];

        using var staff = await CreateAuthClientAsync("staff@agritrace.vn", "Staff@123456");
        var recallRes = await staff.PostAsJsonAsync($"/api/batches/{batch.BatchId}/recall",
            new RecallBatchRequest("Phát hiện dư lượng vượt ngưỡng kiểm định"));
        Assert.Equal(HttpStatusCode.OK, recallRes.StatusCode);

        var trace = (await _client.GetFromJsonAsync<PublicTraceDto>($"/api/trace/{batch.QrSignedPayload}"))!;
        Assert.True(trace.IsRecalled);
    }
}