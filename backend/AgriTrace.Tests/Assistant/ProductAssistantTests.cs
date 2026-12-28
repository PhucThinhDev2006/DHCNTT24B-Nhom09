using System.Net;
using System.Text;
using System.Text.Json;
using AgriTrace.Application.Assistant;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using AgriTrace.Infrastructure.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace AgriTrace.Tests.Assistant;

public sealed class ProductAssistantTests : IDisposable
{
    private sealed class FakeClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }

    private sealed class StubHttpMessageHandler(
        Func<HttpRequestMessage, CancellationToken, Task<HttpResponseMessage>> handler) : HttpMessageHandler
    {
        public HttpRequestMessage? LastRequest { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            LastRequest = request;
            return handler(request, cancellationToken);
        }
    }

    private readonly FakeClock _clock = new(new DateTimeOffset(2026, 12, 23, 10, 0, 0, TimeSpan.Zero));
    private readonly SqliteConnection _conn;
    private readonly AgriTraceDbContext _db;
    private readonly Guid _ownerId;
    private readonly Product _mangoProduct;
    private readonly Product _teaProduct;
    private readonly Product _soldOutProduct;

    public ProductAssistantTests()
    {
        _conn = new SqliteConnection("DataSource=:memory:");
        _conn.Open();

        var dbOptions = new DbContextOptionsBuilder<AgriTraceDbContext>()
            .UseSqlite(_conn)
            .Options;
        _db = new AgriTraceDbContext(dbOptions);
        _db.Database.EnsureCreated();

        var seedTime = _clock.GetUtcNow().AddDays(-40);
        var owner = new AppUser
        {
            Id = Guid.NewGuid(),
            UserName = "htx@test.vn",
            Email = "htx@test.vn",
            EmailConfirmed = true,
            DisplayName = "HTX Test",
            NormalizedUserName = "HTX@TEST.VN",
            NormalizedEmail = "HTX@TEST.VN",
            IsActive = true,
            CreatedAt = seedTime
        };
        _ownerId = owner.Id;
        _db.Users.Add(owner);

        _db.Regions.AddRange(
            Region.Create(1, RegionCode.North, "Miền Bắc"),
            Region.Create(3, RegionCode.South, "Miền Nam"));
        _db.Provinces.AddRange(
            Province.Create(22, 1, "TN", "Thái Nguyên"),
            Province.Create(52, 3, "DT", "Đồng Tháp"));
        _db.Certifications.AddRange(
            Certification.Create(3, CertificationType.Ocop5, "OCOP 5 Sao", "Bộ NN&PTNT"),
            Certification.Create(5, CertificationType.GlobalGap, "GlobalG.A.P.", "GlobalG.A.P."));

        var coopSouth = Cooperative.Create(_ownerId, 52, "HTX Xoài Cao Lãnh", "1400112233", "Cao Lãnh, Đồng Tháp", seedTime);
        var coopNorth = Cooperative.Create(_ownerId, 22, "HTX Chè Tân Cương", "4600112233", "Tân Cương, Thái Nguyên", seedTime);
        coopSouth.Approve(_ownerId, seedTime);
        coopNorth.Approve(_ownerId, seedTime);
        _db.Cooperatives.AddRange(coopSouth, coopNorth);

        var certSouth = CooperativeCertification.Create(coopSouth.Id, 5, "GG-001", new DateOnly(2026, 1, 1), new DateOnly(2027, 12, 31), "https://cert/1.pdf");
        var certNorth = CooperativeCertification.Create(coopNorth.Id, 3, "OCOP-001", new DateOnly(2026, 1, 1), new DateOnly(2027, 12, 31), "https://cert/2.pdf");
        certSouth.Approve(_ownerId, seedTime);
        certNorth.Approve(_ownerId, seedTime);
        _db.CooperativeCertifications.AddRange(certSouth, certNorth);

        _mangoProduct = Product.Create(
            coopSouth.Id,
            "Trái cây",
            "Xoài Cát Chu Cao Lãnh",
            "Xoài chín cây ngọt thanh.",
            "thùng 2kg",
            165_000m,
            """{"imageUrl":"/uploads/products/xoai.jpg","baoQuan":"Ngăn mát 5-8°C trong 5 ngày"}""",
            seedTime);
        _teaProduct = Product.Create(
            coopNorth.Id,
            "Trà & Đồ uống",
            "Trà Nõn Tôm Tân Cương",
            "Trà xanh búp non đậm hậu.",
            "hộp 200g",
            320_000m,
            """{"imageUrl":"/uploads/products/tra.jpg"}""",
            seedTime);
        _soldOutProduct = Product.Create(
            coopSouth.Id,
            "Trái cây",
            "Nhãn Xuồng Hết Hàng",
            "Đã bán hết.",
            "kg",
            90_000m,
            null,
            seedTime);
        _db.Products.AddRange(_mangoProduct, _teaProduct, _soldOutProduct);

        CreateHarvestedBatch(_mangoProduct, coopSouth.Id, "DT-XOAI-01", 32m, 165_000m);
        CreateHarvestedBatch(_teaProduct, coopNorth.Id, "TN-TRA-01", 18m, 320_000m);
        var soldOutBatch = CreateHarvestedBatch(_soldOutProduct, coopSouth.Id, "DT-NHAN-00", 10m, 90_000m);
        soldOutBatch.DeductStock(10m, _clock.GetUtcNow());

        _db.SaveChanges();
    }

    [Fact]
    public async Task ChatAsync_WithoutApiKey_UsesFallbackAndFiltersRealSellableCatalog()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("Should not call HTTP without API key"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Đặc sản miền Nam đạt GlobalGAP dưới 200k?"));

        Assert.Equal("fallback", result.Mode);
        Assert.Single(result.Products);
        Assert.Equal(_mangoProduct.Id, result.Products[0].ProductId);
        Assert.Contains("GlobalGAP", result.Products[0].Certifications);
        Assert.DoesNotContain(result.Products, p => p.ProductId == _soldOutProduct.Id);
    }

    [Fact]
    public async Task ChatAsync_WithCurrentProductId_AnswersWithContextualProductDetails()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest(
            "Sản phẩm này bảo quản như thế nào và còn bao nhiêu?",
            CurrentProductId: _mangoProduct.Id));

        Assert.Equal("fallback", result.Mode);
        Assert.Contains("Xoài Cát Chu Cao Lãnh", result.Reply);
        Assert.Contains("32", result.Reply);
        Assert.Contains("Ngăn mát 5-8°C", result.Reply);
        Assert.Single(result.Products);
        Assert.Equal(_mangoProduct.Id, result.Products[0].ProductId);
    }

    [Fact]
    public async Task ChatAsync_WithValidGeminiResponse_ReturnsGeminiModeAndStripsFakeProductIds()
    {
        var fakeId = Guid.NewGuid();
        var structuredJson = $$"""
            {
              "reply": "Bạn nên thử Xoài Cát Chu đạt chuẩn GlobalG.A.P. nhé!",
              "productIds": ["{{_mangoProduct.Id}}", "{{fakeId}}"],
              "suggestedQuestions": ["Còn hàng không?", "Phí giao hàng ra sao?"]
            }
            """;
        var geminiEnvelope = $$"""
            {
              "candidates": [
                {
                  "content": {
                    "parts": [
                      { "text": {{JsonSerializer.Serialize(structuredJson)}} }
                    ]
                  }
                }
              ]
            }
            """;

        var handler = new StubHttpMessageHandler((_, _) =>
            Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(geminiEnvelope, Encoding.UTF8, "application/json")
            }));

        var service = CreateService(handler, apiKey: "test-gemini-key");

        var result = await service.ChatAsync(new AssistantChatRequest("Tư vấn xoài ngon giúp mình"));

        Assert.Equal("gemini", result.Mode);
        Assert.Contains("GlobalGAP", result.Reply);
        Assert.DoesNotContain("GlobalG.A.P.", result.Reply);
        Assert.Single(result.Products);
        Assert.Equal(_mangoProduct.Id, result.Products[0].ProductId);
        Assert.NotNull(handler.LastRequest);
        Assert.Equal("test-gemini-key", handler.LastRequest!.Headers.GetValues("x-goog-api-key").Single());
    }

    [Fact]
    public async Task ChatAsync_WhenGeminiFails_FallsBackGracefullyToLocalCatalog()
    {
        var handler = new StubHttpMessageHandler((_, _) =>
            Task.FromResult(new HttpResponseMessage(HttpStatusCode.TooManyRequests)));

        var service = CreateService(handler, apiKey: "test-gemini-key");

        var result = await service.ChatAsync(new AssistantChatRequest("Có trà miền Bắc nào không?"));

        Assert.Equal("fallback", result.Mode);
        Assert.Single(result.Products);
        Assert.Equal(_teaProduct.Id, result.Products[0].ProductId);
    }

    [Fact]
    public async Task ChatAsync_GreetingQuestion_AnswersNaturallyWithoutDumpingProducts()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Xin chào, bạn làm được gì?"));

        Assert.Equal("fallback", result.Mode);
        Assert.Empty(result.Products);
        Assert.Contains("Magri", result.Reply);
    }

    [Fact]
    public async Task ChatAsync_PoliteAckOrThanks_AnswersNaturallyWithoutProducts()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var okResult = await service.ChatAsync(new AssistantChatRequest("OK"));
        var thanksResult = await service.ChatAsync(new AssistantChatRequest("Cảm ơn bạn"));

        Assert.Equal("fallback", okResult.Mode);
        Assert.Empty(okResult.Products);
        Assert.Contains("Magri", okResult.Reply);

        Assert.Equal("fallback", thanksResult.Mode);
        Assert.Empty(thanksResult.Products);
        Assert.Contains("Magri", thanksResult.Reply);
    }

    [Fact]
    public async Task ChatAsync_BlankMessage_ThrowsBusinessRuleException()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.ChatAsync(new AssistantChatRequest("   ")));
    }

    [Fact]
    public async Task ChatAsync_SynonymCheMatchesTraProduct_AndPopulatesDefaultBatch()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Có chè miền Bắc nào ngon không?"));

        Assert.Equal("fallback", result.Mode);
        Assert.Single(result.Products);
        Assert.Equal(_teaProduct.Id, result.Products[0].ProductId);
        Assert.NotNull(result.Products[0].DefaultBatchId);
        Assert.Equal("TN-TRA-01", result.Products[0].DefaultBatchCode);
    }

    [Fact]
    public async Task ChatAsync_ApproximateBudget_MatchesWithinRange()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Tìm đặc sản tầm 160k"));

        Assert.Equal("fallback", result.Mode);
        Assert.Single(result.Products);
        Assert.Equal(_mangoProduct.Id, result.Products[0].ProductId);
    }

    [Fact]
    public async Task ChatAsync_PureQrOrShippingQuestion_DoesNotDumpUnrelatedProducts()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var qrResult = await service.ChatAsync(new AssistantChatRequest("Cách kiểm tra tem QR an toàn?"));
        var shipResult = await service.ChatAsync(new AssistantChatRequest("Phí giao hàng tính thế nào?"));

        Assert.Empty(qrResult.Products);
        Assert.Empty(shipResult.Products);
    }

    [Fact]
    public async Task ChatAsync_RealBatchCodeLookup_ReturnsLiveBatchInfoAndRecallWarning()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var validResult = await service.ChatAsync(new AssistantChatRequest("Kiểm tra giúp mình mã lô DT-XOAI-01"));

        Assert.NotNull(validResult.BatchInfo);
        Assert.Equal("DT-XOAI-01", validResult.BatchInfo!.BatchCode);
        Assert.False(validResult.BatchInfo.IsRecalled);
        Assert.Equal(1, validResult.BatchInfo.FarmingLogCount);
        Assert.Equal("Cao Lãnh, Đồng Tháp", validResult.BatchInfo.CooperativeAddress);
        Assert.NotNull(validResult.BatchInfo.RecentLogs);
        Assert.Single(validResult.BatchInfo.RecentLogs!);
        Assert.Equal("Gieo trồng", validResult.BatchInfo.RecentLogs![0].Description);
        Assert.Single(validResult.Products);

        // Recall batch and verify live warning
        var recalledBatch = _db.HarvestBatches.Single(b => b.BatchCode == "TN-TRA-01");
        recalledBatch.Recall("Phát hiện lỗi bao bì");
        _db.SaveChanges();

        var recallResult = await service.ChatAsync(new AssistantChatRequest("Tra cứu lô TN-TRA-01"));

        Assert.NotNull(recallResult.BatchInfo);
        Assert.True(recallResult.BatchInfo!.IsRecalled);
        Assert.Contains("thu hồi", recallResult.Reply, StringComparison.OrdinalIgnoreCase);
        Assert.Empty(recallResult.Products);
    }

    [Fact]
    public async Task StreamChatAsync_EmitsDeltaChunksAndFinalResponse()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var chunks = new List<AssistantStreamChunk>();
        await foreach (var chunk in service.StreamChatAsync(new AssistantChatRequest("Đặc sản miền Nam đạt GlobalGAP dưới 200k?")))
        {
            chunks.Add(chunk);
        }

        Assert.Contains(chunks, c => c.EventType == "delta" && !string.IsNullOrEmpty(c.DeltaText));
        var finalChunk = chunks.Last();
        Assert.Equal("final", finalChunk.EventType);
        Assert.NotNull(finalChunk.FinalResponse);
        Assert.Single(finalChunk.FinalResponse!.Products);
        Assert.Equal(_mangoProduct.Id, finalChunk.FinalResponse.Products[0].ProductId);
    }

    [Fact]
    public async Task ChatAsync_ReflectsLiveDatabaseChangesImmediately()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var before = await service.ChatAsync(new AssistantChatRequest(
            "Sản phẩm này còn bao nhiêu hàng?",
            CurrentProductId: _mangoProduct.Id));
        Assert.Contains("32", before.Reply);

        // Simulate a real order deducting 12 boxes immediately in DB
        var batch = _db.HarvestBatches.Single(b => b.BatchCode == "DT-XOAI-01");
        batch.DeductStock(12m, _clock.GetUtcNow());
        _db.SaveChanges();

        var after = await service.ChatAsync(new AssistantChatRequest(
            "Sản phẩm này còn bao nhiêu hàng?",
            CurrentProductId: _mangoProduct.Id));
        Assert.Contains("20", after.Reply);
        Assert.DoesNotContain("32", after.Reply);
    }

    [Fact]
    public async Task ChatAsync_UnknownBatchCode_ExplicitlyReportsNotFound()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Kiểm tra mã lô DT-FAKE-999 giúp mình"));

        Assert.Null(result.BatchInfo);
        Assert.Empty(result.Products);
        Assert.Contains("không tìm thấy mã lô", result.Reply, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("DT-FAKE-999", result.Reply);
    }

    [Fact]
    public async Task ChatAsync_ProductNotInCatalog_DoesNotFalselyClaimMatch()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Có sầu riêng Musang King không?"));

        Assert.Contains("chưa có sản phẩm khớp", result.Reply, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Mình tìm thấy", result.Reply, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task ChatAsync_OverviewStatsQuestion_ReturnsExactLiveDatabaseCounts()
    {
        var handler = new StubHttpMessageHandler((_, _) => throw new InvalidOperationException("No HTTP"));
        var service = CreateService(handler, apiKey: "");

        var result = await service.ChatAsync(new AssistantChatRequest("Hệ thống hiện có bao nhiêu sản phẩm đang mở bán?"));

        Assert.Empty(result.Products);
        Assert.Contains("2 đặc sản", result.Reply);
        Assert.Contains("2 hợp tác xã", result.Reply);
        Assert.Contains("Xoài Cát Chu Cao Lãnh", result.Reply);
        Assert.Contains("165.000đ", result.Reply);
    }

    [Fact]
    public async Task ChatAsync_GeminiPrompt_IncludesRealDbStatsBatchesCertsAndLowTemperature()
    {
        string? capturedBody = null;
        var structuredJson = $$"""
            {
              "reply": "Hiện có Xoài Cát Chu Cao Lãnh mã lô DT-XOAI-01.",
              "productIds": ["{{_mangoProduct.Id}}"],
              "suggestedQuestions": []
            }
            """;
        var geminiEnvelope = $$"""
            {
              "candidates": [
                {
                  "content": {
                    "parts": [
                      { "text": {{JsonSerializer.Serialize(structuredJson)}} }
                    ]
                  }
                }
              ]
            }
            """;

        var handler = new StubHttpMessageHandler(async (req, ct) =>
        {
            capturedBody = await req.Content!.ReadAsStringAsync(ct);
            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(geminiEnvelope, Encoding.UTF8, "application/json")
            };
        });

        var service = CreateService(handler, apiKey: "test-gemini-key");
        var result = await service.ChatAsync(new AssistantChatRequest("Cho mình thông tin lô Xoài Cát Chu"));

        Assert.Equal("gemini", result.Mode);
        Assert.NotNull(capturedBody);
        using var doc = JsonDocument.Parse(capturedBody!);
        var systemText = doc.RootElement
            .GetProperty("system_instruction")
            .GetProperty("parts")[0]
            .GetProperty("text")
            .GetString()!;
        var temperature = doc.RootElement
            .GetProperty("generationConfig")
            .GetProperty("temperature")
            .GetDouble();

        Assert.Contains("DB_STATS_JSON", systemText);
        Assert.Contains("DT-XOAI-01", systemText);
        Assert.Contains("GG-001", systemText);
        Assert.Contains("Cao Lãnh, Đồng Tháp", systemText);
        Assert.Contains("01/02/2027", systemText);
        Assert.Equal(0.1, temperature, precision: 2);
    }

    private HarvestBatch CreateHarvestedBatch(Product product, Guid coopId, string code, decimal qty, decimal price)
    {
        var now = _clock.GetUtcNow();
        var batch = HarvestBatch.Create(product.Id, coopId, code, new DateOnly(2026, 9, 1));
        var log = FarmingLog.Create(batch.Id, 1, LogActivityType.Seeding, "Gieo trồng", null, 0, now.AddDays(-50), FarmingLog.GenesisHash, _ownerId);
        log.Lock(now.AddDays(-49));
        batch.Harvest([log], qty, price, new DateOnly(2027, 2, 1), now.AddDays(-25));
        _db.HarvestBatches.Add(batch);
        _db.FarmingLogs.Add(log);
        return batch;
    }

    private ProductAssistantService CreateService(
        StubHttpMessageHandler handler,
        string apiKey)
    {
        var httpClient = new HttpClient(handler);
        var opts = Options.Create(new GeminiOptions
        {
            ApiKey = apiKey,
            Model = "gemini-2.5-flash-lite",
            TimeoutSeconds = 5
        });
        return new ProductAssistantService(_db, httpClient, opts, _clock, NullLogger<ProductAssistantService>.Instance);
    }

    public void Dispose()
    {
        _db.Dispose();
        _conn.Dispose();
    }
}
