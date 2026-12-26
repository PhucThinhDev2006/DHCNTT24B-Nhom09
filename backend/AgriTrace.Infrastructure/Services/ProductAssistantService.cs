using System.Globalization;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using AgriTrace.Application.Assistant;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AgriTrace.Infrastructure.Services;

public sealed partial class ProductAssistantService(
    AgriTraceDbContext db,
    HttpClient httpClient,
    IOptions<GeminiOptions> geminiOptions,
    TimeProvider clock,
    ILogger<ProductAssistantService> logger) : IProductAssistantService
{
    private const int MaxMessageLength = 600;
    private const int MaxHistoryTurns = 6;
    private const int MaxProductCards = 4;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        PropertyNameCaseInsensitive = true
    };

    private static readonly string[] DefaultSuggestions =
    [
        "Đặc sản miền Nam đạt GlobalGAP?",
        "Gợi ý quà biếu dưới 200k",
        "Có loại trà hoặc cà phê nào ngon?",
        "Cách kiểm tra tem QR an toàn?"
    ];

    public async Task<AssistantChatResponse> ChatAsync(AssistantChatRequest request, CancellationToken ct = default)
    {
        var message = request.Message?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(message))
        {
            throw new BusinessRuleException("Vui lòng nhập câu hỏi để trợ lý hỗ trợ bạn.", "ASSISTANT_EMPTY_MESSAGE");
        }

        if (message.Length > MaxMessageLength)
        {
            message = message[..MaxMessageLength];
        }

        var catalog = await LoadSellableCatalogAsync(ct);

        var options = geminiOptions.Value;
        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            var geminiResponse = await TryAskGeminiAsync(message, request.CurrentProductId, request.History, catalog, options, ct);
            if (geminiResponse is not null)
            {
                return geminiResponse;
            }
        }

        return BuildFallbackResponse(message, request.CurrentProductId, catalog);
    }

    private sealed record CatalogContextItem(
        AssistantProductCardDto Card,
        string Description,
        string MetadataSummary,
        string NormalizedSearchText);

    private async Task<List<CatalogContextItem>> LoadSellableCatalogAsync(CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);

        var rows = await (
            from p in db.Products.AsNoTracking()
            join c in db.Cooperatives.AsNoTracking() on p.CooperativeId equals c.Id
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            where p.IsActive && c.Status == VerificationStatus.Approved
                && db.HarvestBatches.Any(b =>
                    b.ProductId == p.Id
                    && b.Status == BatchStatus.Harvested
                    && b.AvailableQuantity > 0
                    && b.ExpiryDate >= today)
                && db.CooperativeCertifications.Any(cc =>
                    cc.CooperativeId == c.Id
                    && cc.Status == VerificationStatus.Approved
                    && cc.ExpiryDate >= today)
            orderby p.Name
            select new
            {
                p.Id,
                p.Name,
                p.Category,
                p.Description,
                p.Unit,
                p.BasePrice,
                p.MetadataJson,
                CoopId = c.Id,
                CoopName = c.Name,
                ProvinceName = pr.Name,
                RegionName = r.Name
            }
        ).ToListAsync(ct);

        if (rows.Count == 0)
        {
            return [];
        }

        var productIds = rows.Select(x => x.Id).ToList();
        var coopIds = rows.Select(x => x.CoopId).Distinct().ToList();

        var batchAgg = await db.HarvestBatches.AsNoTracking()
            .Where(b => productIds.Contains(b.ProductId)
                && b.Status == BatchStatus.Harvested
                && b.AvailableQuantity > 0
                && b.ExpiryDate >= today)
            .GroupBy(b => b.ProductId)
            .Select(g => new
            {
                ProductId = g.Key,
                MinPrice = g.Min(b => b.UnitPrice),
                TotalQty = g.Sum(b => b.AvailableQuantity)
            })
            .ToDictionaryAsync(x => x.ProductId, ct);

        var certMap = (await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where coopIds.Contains(cc.CooperativeId)
                && cc.Status == VerificationStatus.Approved
                && cc.ExpiryDate >= today
            select new { cc.CooperativeId, cert.Name }
        ).ToListAsync(ct))
        .GroupBy(x => x.CooperativeId)
        .ToDictionary(
            g => g.Key,
            g => (IReadOnlyList<string>)g.Select(x => NormalizeCertLabel(x.Name)).Distinct().ToList());

        var reviewAgg = await db.Reviews.AsNoTracking()
            .Where(r => productIds.Contains(r.ProductId))
            .GroupBy(r => r.ProductId)
            .Select(g => new
            {
                ProductId = g.Key,
                Avg = g.Average(r => (double)r.Rating),
                Count = g.Count()
            })
            .ToDictionaryAsync(x => x.ProductId, ct);

        var result = new List<CatalogContextItem>(rows.Count);
        foreach (var row in rows)
        {
            batchAgg.TryGetValue(row.Id, out var batch);
            certMap.TryGetValue(row.CoopId, out var certs);
            reviewAgg.TryGetValue(row.Id, out var rev);

            var certList = certs ?? [];
            var price = batch?.MinPrice ?? row.BasePrice;
            var qty = batch?.TotalQty ?? 0m;
            var primaryImage = ExtractPrimaryImageUrl(row.MetadataJson);
            var metadataSummary = ExtractMetadataSummary(row.MetadataJson);

            var card = new AssistantProductCardDto(
                row.Id,
                row.Name,
                row.Category,
                row.Unit,
                price,
                qty,
                row.CoopName,
                row.ProvinceName,
                row.RegionName,
                certList,
                rev is not null ? Math.Round(rev.Avg, 1) : 0,
                rev?.Count ?? 0,
                primaryImage);

            var searchBlob = NormalizeText(
                $"{row.Name} {row.Category} {row.Description} {row.CoopName} {row.ProvinceName} {row.RegionName} {string.Join(' ', certList)} {metadataSummary}");

            result.Add(new CatalogContextItem(card, row.Description, metadataSummary, searchBlob));
        }

        return result;
    }

    private async Task<AssistantChatResponse?> TryAskGeminiAsync(
        string userMessage,
        Guid? currentProductId,
        IReadOnlyList<AssistantHistoryMessage>? history,
        List<CatalogContextItem> catalog,
        GeminiOptions options,
        CancellationToken ct)
    {
        try
        {
            var baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
                ? "https://generativelanguage.googleapis.com/v1beta"
                : options.BaseUrl.TrimEnd('/');
            var model = string.IsNullOrWhiteSpace(options.Model)
                ? "gemini-3.5-flash-lite"
                : options.Model.Trim();
            var endpoint = $"{baseUrl}/models/{Uri.EscapeDataString(model)}:generateContent";

            var catalogPayload = catalog.Select(x => new
            {
                id = x.Card.ProductId,
                name = x.Card.Name,
                category = x.Card.Category,
                unit = x.Card.Unit,
                priceVnd = x.Card.Price,
                availableQuantity = x.Card.AvailableQuantity,
                region = x.Card.RegionName,
                province = x.Card.ProvinceName,
                cooperative = x.Card.CooperativeName,
                certifications = x.Card.Certifications,
                rating = x.Card.AverageRating,
                reviewCount = x.Card.ReviewCount,
                description = x.Description,
                details = x.MetadataSummary
            });

            var currentProductNote = currentProductId.HasValue
                ? catalog.FirstOrDefault(x => x.Card.ProductId == currentProductId.Value) is { } focused
                    ? $"Khách hàng hiện đang mở trang chi tiết sản phẩm: {focused.Card.Name} (id: {focused.Card.ProductId}). Nếu khách hỏi 'sản phẩm này', 'món này', hãy ưu tiên trả lời đúng sản phẩm này."
                    : string.Empty
                : string.Empty;

            var systemInstruction = $$"""
                Bạn là Magri — Trợ lý Tư vấn Nông sản của nền tảng AgriTrace OCOP (chuyên đặc sản 3 miền Việt Nam đạt chuẩn VietGAP, GlobalGAP, OCOP, Hữu cơ có truy xuất nguồn gốc tem QR và kiểm soát thời gian cách ly PHI).
                Quy tắc bắt buộc:
                1. Chỉ tư vấn các sản phẩm có thật trong danh sách CATALOG_JSON dưới đây. Tuyệt đối KHÔNG bịa tên sản phẩm, giá, tồn kho hay chứng nhận không có trong danh sách.
                2. Chỉ đưa UUID vào `productIds` khi khách thực sự đang hỏi tìm, gợi ý, so sánh, kiểm tra giá/tồn kho hoặc hỏi về sản phẩm cụ thể. Nếu khách chỉ chào hỏi ("Xin chào", "Bạn làm được gì?"), trò chuyện chung hoặc hỏi chính sách/tem QR/vận chuyển thì để `productIds: []` (mảng rỗng) và trả lời tự nhiên.
                3. Luôn viết "GlobalGAP" (không viết "GlobalG.A.P."). Không nhắc các thuật ngữ mã hóa kỹ thuật như SHA-256 hay HMAC.
                4. Phí giao hàng AgriTrace: nội miền 25.000đ, liền kề 40.000đ, xuyên Việt 55.000đ, miễn phí vận chuyển cho đơn từ 500.000đ.
                5. Trả lời bằng tiếng Việt thân thiện, tự nhiên, ngắn gọn (1-4 câu), đi thẳng vào câu hỏi của khách. Với câu giao tiếp xã giao ngắn như "OK", "Cảm ơn", "Tạm biệt", chỉ đáp lại nhẹ nhàng 1-2 câu và để `productIds: []`, `suggestedQuestions: []`.
                6. BẮT BUỘC trả về JSON hợp lệ theo đúng schema sau (không kèm markdown):
                {
                  "reply": "Câu trả lời ngắn gọn, tự nhiên bằng tiếng Việt",
                  "productIds": ["uuid-sản-phẩm-liên-quan-tối-đa-4-món-hoặc-rỗng"],
                  "suggestedQuestions": ["0 đến 3 câu hỏi ngắn tiếp theo nếu thực sự cần gợi ý"]
                }
                {{currentProductNote}}

                CATALOG_JSON:
                {{JsonSerializer.Serialize(catalogPayload, JsonOptions)}}
                """;

            var contents = new List<object>();
            if (history is { Count: > 0 })
            {
                foreach (var turn in history.TakeLast(MaxHistoryTurns))
                {
                    if (string.IsNullOrWhiteSpace(turn.Content)) continue;
                    var role = string.Equals(turn.Role, "assistant", StringComparison.OrdinalIgnoreCase)
                        || string.Equals(turn.Role, "model", StringComparison.OrdinalIgnoreCase)
                        ? "model"
                        : "user";
                    contents.Add(new
                    {
                        role,
                        parts = new[] { new { text = turn.Content.Trim() } }
                    });
                }
            }

            contents.Add(new
            {
                role = "user",
                parts = new[] { new { text = userMessage } }
            });

            var requestBody = new
            {
                system_instruction = new
                {
                    parts = new[] { new { text = systemInstruction } }
                },
                contents,
                generationConfig = new
                {
                    temperature = 0.4,
                    maxOutputTokens = 1024,
                    responseMimeType = "application/json"
                }
            };

            using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            timeoutCts.CancelAfter(TimeSpan.FromSeconds(Math.Clamp(options.TimeoutSeconds, 4, 30)));

            HttpResponseMessage? httpRes = null;
            for (var attempt = 0; attempt < 2; attempt++)
            {
                using var httpReq = new HttpRequestMessage(HttpMethod.Post, endpoint)
                {
                    Content = JsonContent.Create(requestBody, options: JsonOptions)
                };
                httpReq.Headers.Add("x-goog-api-key", options.ApiKey.Trim());

                httpRes = await httpClient.SendAsync(httpReq, timeoutCts.Token);
                if (httpRes.IsSuccessStatusCode)
                {
                    break;
                }

                var code = (int)httpRes.StatusCode;
                if (attempt == 0 && (code == 429 || code == 503))
                {
                    httpRes.Dispose();
                    httpRes = null;
                    await Task.Delay(700, timeoutCts.Token);
                    continue;
                }

                break;
            }

            if (httpRes is null)
            {
                return null;
            }

            using (httpRes)
            {
                if (!httpRes.IsSuccessStatusCode)
                {
                    logger.LogWarning("Gemini API returned status {StatusCode}; falling back to local catalog assistant.", (int)httpRes.StatusCode);
                    return null;
                }

                var rawResponse = await httpRes.Content.ReadAsStringAsync(timeoutCts.Token);
                var textPayload = ExtractGeminiCandidateText(rawResponse);
                if (string.IsNullOrWhiteSpace(textPayload))
                {
                    logger.LogWarning("Gemini API returned empty candidate text; falling back to local catalog assistant.");
                    return null;
                }

                var cleanedJson = StripCodeFence(textPayload);
                var structured = JsonSerializer.Deserialize<GeminiStructuredPayload>(cleanedJson, JsonOptions);
                if (structured is null || string.IsNullOrWhiteSpace(structured.Reply))
                {
                    logger.LogWarning("Gemini structured payload could not be parsed; falling back to local catalog assistant.");
                    return null;
                }

                var catalogById = catalog.ToDictionary(x => x.Card.ProductId, x => x.Card);
                var cards = new List<AssistantProductCardDto>();
                if (structured.ProductIds is { Count: > 0 })
                {
                    foreach (var rawId in structured.ProductIds)
                    {
                        if (Guid.TryParse(rawId, out var id)
                            && catalogById.TryGetValue(id, out var card)
                            && cards.All(c => c.ProductId != id))
                        {
                            cards.Add(card);
                            if (cards.Count >= MaxProductCards) break;
                        }
                    }
                }

                var suggestions = (structured.SuggestedQuestions ?? [])
                    .Where(s => !string.IsNullOrWhiteSpace(s))
                    .Select(s => NormalizeCertLabel(s.Trim()))
                    .Distinct()
                    .Take(3)
                    .ToList();

                return new AssistantChatResponse(
                    NormalizeCertLabel(structured.Reply.Trim()),
                    cards,
                    suggestions,
                    "gemini");
            }
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            logger.LogWarning("Gemini API request timed out; falling back to local catalog assistant.");
            return null;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Gemini API call failed; falling back to local catalog assistant.");
            return null;
        }
    }

    private sealed class GeminiStructuredPayload
    {
        public string? Reply { get; set; }
        public List<string>? ProductIds { get; set; }
        public List<string>? SuggestedQuestions { get; set; }
    }

    private static AssistantChatResponse BuildFallbackResponse(
        string message,
        Guid? currentProductId,
        List<CatalogContextItem> catalog)
    {
        var normalized = NormalizeText(message);

        if (catalog.Count == 0)
        {
            return new AssistantChatResponse(
                "Hiện chưa có lô sản phẩm nào đang mở bán trên hệ thống. Bạn vui lòng quay lại sau ít phút nhé.",
                [],
                DefaultSuggestions,
                "fallback");
        }

        // 0. Greeting & capability intent (do not dump random products)
        if (ContainsAny(normalized, "lam duoc gi", "ban la ai", "giup duoc gi", "ho tro gi", "chuc nang", "gioi thieu")
            || (ContainsAny(normalized, "xin chao", "hello", "hi", "chao ban", "chao agri", "chao magri") && normalized.Length <= 40))
        {
            return new AssistantChatResponse(
                "Xin chào! Mình là Magri — trợ lý tư vấn đặc sản của AgriTrace OCOP. Mình có thể giúp bạn tìm đặc sản 3 miền theo ngân sách hoặc chứng nhận (VietGAP, GlobalGAP, OCOP), kiểm tra tồn kho & cách bảo quản từng món, và hướng dẫn tra cứu tem QR truy xuất nguồn gốc.",
                [],
                [
                    "Đặc sản miền Nam đạt GlobalGAP?",
                    "Gợi ý quà biếu dưới 200k",
                    "Cách kiểm tra tem QR an toàn?"
                ],
                "fallback");
        }

        // 0b. Polite acknowledgment / thank-you / farewell intent (do not dump products)
        if (ContainsAny(normalized, "cam on", "thank", "tks", "tam biet", "bye")
            || normalized is "ok" or "oke" or "okay" or "uk" or "um" or "uhm" or "vang" or "da" or "duoc" or "duoc roi" or "tot qua")
        {
            var reply = ContainsAny(normalized, "cam on", "thank", "tks")
                ? "Không có chi ạ! Khi nào cần Magri tư vấn thêm về đặc sản 3 miền hay kiểm tra tem QR, bạn cứ nhắn mình nhé."
                : ContainsAny(normalized, "tam biet", "bye")
                    ? "Tạm biệt bạn! Chúc bạn một ngày thật vui và chọn được đặc sản ưng ý tại AgriTrace OCOP nhé."
                    : "Dạ vâng! Nếu bạn cần Magri tìm thêm đặc sản theo vùng miền, ngân sách hoặc chứng nhận thì cứ nhắn nhé.";

            return new AssistantChatResponse(reply, [], [], "fallback");
        }

        // 1. Contextual question about the currently viewed product
        if (currentProductId.HasValue
            && catalog.FirstOrDefault(x => x.Card.ProductId == currentProductId.Value) is { } currentItem
            && (normalized.Contains("nay") || normalized.Contains("bao quan") || normalized.Contains("ton kho")
                || normalized.Contains("con hang") || normalized.Contains("con bao nhieu") || normalized.Contains("gia")))
        {
            var certsText = currentItem.Card.Certifications.Count > 0
                ? string.Join(", ", currentItem.Card.Certifications)
                : "đã kiểm duyệt";
            var detailSuffix = string.IsNullOrWhiteSpace(currentItem.MetadataSummary)
                ? string.Empty
                : $" Thông tin thêm: {currentItem.MetadataSummary}.";
            var reply = $"{currentItem.Card.Name} ({currentItem.Card.ProvinceName} - {currentItem.Card.RegionName}) hiện có giá {FormatVnd(currentItem.Card.Price)}/{currentItem.Card.Unit}, còn {currentItem.Card.AvailableQuantity:0.##} {currentItem.Card.Unit} từ {currentItem.Card.CooperativeName} (chứng nhận {certsText}).{detailSuffix}";
            return new AssistantChatResponse(
                reply,
                [currentItem.Card],
                [
                    "Cách kiểm tra tem QR lô hàng này?",
                    "Phí giao hàng tính thế nào?",
                    $"Gợi ý thêm đặc sản {currentItem.Card.RegionName}"
                ],
                "fallback");
        }

        // 2. QR / PHI / Traceability intent
        if (ContainsAny(normalized, "qr", "truy xuat", "phi", "cach ly", "thu hoi", "tem", "kiem chung"))
        {
            var featured = catalog.Take(2).Select(x => x.Card).ToList();
            return new AssistantChatResponse(
                "Mỗi lô hàng đã thu hoạch trên AgriTrace đều có tem QR riêng. Bạn chỉ cần vào mục 'Tra cứu QR' hoặc bấm nút xem QR trên trang chi tiết sản phẩm để kiểm tra nhật ký canh tác, thời gian cách ly thuốc BVTV (PHI), chứng nhận HTX còn hiệu lực và cảnh báo thu hồi nếu có.",
                featured,
                [
                    "Đặc sản miền Nam đạt GlobalGAP?",
                    "Gợi ý quà biếu dưới 200k",
                    "Phí giao hàng tính thế nào?"
                ],
                "fallback");
        }

        // 3. Shipping & order intent
        if (ContainsAny(normalized, "ship", "giao hang", "van chuyen", "freeship", "phi giao", "dat hang"))
        {
            var featured = catalog.Take(2).Select(x => x.Card).ToList();
            return new AssistantChatResponse(
                "Phí vận chuyển tại AgriTrace tính theo vùng miền: nội miền 25.000đ, liên miền liền kề 40.000đ, xuyên Việt 55.000đ và miễn phí giao hàng cho đơn từ 500.000đ. Bạn có thể chọn trực tiếp lô hàng còn hạn ngay trên trang chi tiết sản phẩm.",
                featured,
                [
                    "Gợi ý sản phẩm dưới 200k",
                    "Đặc sản miền Bắc có gì ngon?",
                    "Cách kiểm tra tem QR an toàn?"
                ],
                "fallback");
        }

        // 4. Filter catalog by detected region, cert, price ceiling/floor, and keywords
        IEnumerable<CatalogContextItem> query = catalog;
        var appliedFilters = new List<string>();

        if (ContainsAny(normalized, "mien bac", "phia bac"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("bac"));
            appliedFilters.Add("Miền Bắc");
        }
        else if (ContainsAny(normalized, "mien trung", "tay nguyen", "phia trung"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("trung"));
            appliedFilters.Add("Miền Trung");
        }
        else if (ContainsAny(normalized, "mien nam", "phia nam", "dong bang"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("nam"));
            appliedFilters.Add("Miền Nam");
        }

        if (normalized.Contains("globalgap"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("globalgap")));
            appliedFilters.Add("GlobalGAP");
        }
        else if (normalized.Contains("vietgap"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("vietgap")));
            appliedFilters.Add("VietGAP");
        }
        else if (normalized.Contains("ocop"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("ocop")));
            appliedFilters.Add("OCOP");
        }
        else if (ContainsAny(normalized, "huu co", "organic"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("huu co")));
            appliedFilters.Add("Hữu cơ");
        }

        var maxPrice = TryExtractBudget(normalized, isMin: false);
        if (maxPrice.HasValue)
        {
            query = query.Where(x => x.Card.Price <= maxPrice.Value);
            appliedFilters.Add($"dưới {FormatVnd(maxPrice.Value)}");
        }

        var minPrice = TryExtractBudget(normalized, isMin: true);
        if (minPrice.HasValue)
        {
            query = query.Where(x => x.Card.Price >= minPrice.Value);
            appliedFilters.Add($"từ {FormatVnd(minPrice.Value)}");
        }

        var filtered = query.ToList();

        // Keyword scoring on meaningful tokens
        var tokens = ExtractKeywords(normalized);
        if (tokens.Count > 0)
        {
            var scored = filtered
                .Select(item => new
                {
                    Item = item,
                    Score = tokens.Count(token => item.NormalizedSearchText.Contains(token, StringComparison.Ordinal))
                })
                .Where(x => x.Score > 0)
                .OrderByDescending(x => x.Score)
                .ThenBy(x => x.Item.Card.Price)
                .Select(x => x.Item)
                .ToList();

            if (scored.Count > 0)
            {
                filtered = scored;
            }
        }

        if (filtered.Count == 0)
        {
            var fallbackPicks = catalog.OrderBy(x => x.Card.Price).Take(3).Select(x => x.Card).ToList();
            return new AssistantChatResponse(
                "Mình chưa tìm thấy sản phẩm nào khớp hoàn toàn với tiêu chí bạn nêu. Dưới đây là một vài đặc sản chuẩn vùng miền đang mở bán sẵn lô hàng để bạn tham khảo thêm:",
                fallbackPicks,
                DefaultSuggestions.Take(3).ToList(),
                "fallback");
        }

        var picks = filtered.Take(MaxProductCards).Select(x => x.Card).ToList();
        var filterSummary = appliedFilters.Count > 0
            ? $" theo tiêu chí ({string.Join(", ", appliedFilters)})"
            : string.Empty;

        var replyText = picks.Count == 1
            ? $"Mình gợi ý cho bạn {picks[0].Name} từ {picks[0].CooperativeName} ({picks[0].ProvinceName}) — giá {FormatVnd(picks[0].Price)}/{picks[0].Unit}, hiện còn {picks[0].AvailableQuantity:0.##} {picks[0].Unit}. Bấm vào thẻ bên dưới để xem chi tiết lô hàng và tem QR nhé!"
            : $"Mình tìm thấy {filtered.Count} đặc sản đang mở bán{filterSummary}. Dưới đây là {picks.Count} lựa chọn nổi bật bạn có thể bấm vào để xem chi tiết lô hàng và chứng nhận:";

        return new AssistantChatResponse(
            replyText,
            picks,
            [
                "Cách kiểm tra tem QR lô hàng?",
                "Phí giao hàng tính thế nào?",
                "Gợi ý quà biếu dưới 200k"
            ],
            "fallback");
    }

    private static decimal? TryExtractBudget(string normalized, bool isMin)
    {
        var regex = isMin ? MinPriceRegex() : MaxPriceRegex();
        var match = regex.Match(normalized);
        if (!match.Success) return null;

        var rawNumber = match.Groups["num"].Value.Replace(".", "").Replace(",", "");
        if (!decimal.TryParse(rawNumber, CultureInfo.InvariantCulture, out var value) || value <= 0)
        {
            return null;
        }

        var unit = match.Groups["unit"].Value;
        if (unit is "k" or "nghin" or "ngan")
        {
            return value * 1_000m;
        }
        if (unit is "tr" or "trieu")
        {
            return value * 1_000_000m;
        }
        return value < 1_000m ? value * 1_000m : value;
    }

    private static readonly HashSet<string> StopWords =
    [
        "co", "khong", "nao", "gi", "cua", "cho", "minh", "toi", "ban", "em", "anh", "chi",
        "san", "pham", "dac", "loai", "nhung", "cac", "mot", "vai", "goi", "y", "tu", "van",
        "mua", "dat", "xem", "tim", "giup", "voi", "nhe", "nha", "a", "la", "duoc", "lam",
        "duoi", "tren", "tam", "khoang", "gia", "tien", "vnd", "dong", "ngon", "tot", "nhat",
        "mien", "bac", "trung", "nam", "vietgap", "globalgap", "ocop", "huu", "qua", "bieu", "tang",
        "xin", "chao", "agri", "magri", "hello", "hi"
    ];

    private static List<string> ExtractKeywords(string normalized)
    {
        return TokenSplitRegex()
            .Split(normalized)
            .Where(t => t.Length >= 2 && !StopWords.Contains(t) && !decimal.TryParse(t, out _))
            .Distinct()
            .Take(6)
            .ToList();
    }

    private static bool ContainsAny(string haystack, params string[] needles)
        => needles.Any(n => haystack.Contains(n, StringComparison.Ordinal));

    private static string FormatVnd(decimal amount)
        => $"{amount:N0}đ".Replace(',', '.');

    private static string NormalizeCertLabel(string raw)
        => raw.Replace("GlobalG.A.P.", "GlobalGAP", StringComparison.OrdinalIgnoreCase);

    private static string NormalizeText(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return string.Empty;
        var decomposed = input.Replace('đ', 'd').Replace('Đ', 'D').Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(decomposed.Length);
        foreach (var ch in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
            {
                sb.Append(char.ToLowerInvariant(ch));
            }
        }
        return sb.ToString().Normalize(NormalizationForm.FormC);
    }

    private static string? ExtractGeminiCandidateText(string rawJson)
    {
        using var doc = JsonDocument.Parse(rawJson);
        if (!doc.RootElement.TryGetProperty("candidates", out var candidates)
            || candidates.ValueKind != JsonValueKind.Array
            || candidates.GetArrayLength() == 0)
        {
            return null;
        }

        var first = candidates[0];
        if (!first.TryGetProperty("content", out var content)
            || !content.TryGetProperty("parts", out var parts)
            || parts.ValueKind != JsonValueKind.Array)
        {
            return null;
        }

        var sb = new StringBuilder();
        foreach (var part in parts.EnumerateArray())
        {
            if (part.TryGetProperty("thought", out var thoughtProp) && thoughtProp.ValueKind == JsonValueKind.True)
            {
                continue;
            }
            if (part.TryGetProperty("text", out var textProp) && textProp.ValueKind == JsonValueKind.String)
            {
                sb.Append(textProp.GetString());
            }
        }
        return sb.ToString();
    }

    private static string StripCodeFence(string raw)
    {
        var trimmed = raw.Trim();
        if (!trimmed.StartsWith("```", StringComparison.Ordinal))
        {
            return trimmed;
        }

        var firstNewline = trimmed.IndexOf('\n');
        var lastFence = trimmed.LastIndexOf("```", StringComparison.Ordinal);
        if (firstNewline > 0 && lastFence > firstNewline)
        {
            return trimmed[(firstNewline + 1)..lastFence].Trim();
        }
        return trimmed;
    }

    private static string? ExtractPrimaryImageUrl(string? metadataJson)
    {
        if (string.IsNullOrWhiteSpace(metadataJson)) return null;
        try
        {
            using var doc = JsonDocument.Parse(metadataJson);
            if (doc.RootElement.ValueKind != JsonValueKind.Object) return null;

            if (doc.RootElement.TryGetProperty("imageUrls", out var urlsProp) &&
                urlsProp.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in urlsProp.EnumerateArray())
                {
                    if (item.ValueKind == JsonValueKind.String)
                    {
                        var val = item.GetString()?.Trim();
                        if (!string.IsNullOrWhiteSpace(val)) return val;
                    }
                }
            }

            if (doc.RootElement.TryGetProperty("imageUrl", out var urlProp) &&
                urlProp.ValueKind == JsonValueKind.String)
            {
                var val = urlProp.GetString()?.Trim();
                if (!string.IsNullOrWhiteSpace(val)) return val;
            }
        }
        catch
        {
            // Ignore malformed metadata
        }
        return null;
    }

    private static string ExtractMetadataSummary(string? metadataJson)
    {
        if (string.IsNullOrWhiteSpace(metadataJson)) return string.Empty;
        try
        {
            using var doc = JsonDocument.Parse(metadataJson);
            if (doc.RootElement.ValueKind != JsonValueKind.Object) return string.Empty;

            var parts = new List<string>();
            foreach (var prop in doc.RootElement.EnumerateObject())
            {
                if (prop.Name.Equals("imageUrl", StringComparison.OrdinalIgnoreCase)
                    || prop.Name.Equals("imageUrls", StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                var val = prop.Value.ValueKind == JsonValueKind.String
                    ? prop.Value.GetString()?.Trim()
                    : prop.Value.ToString();
                if (!string.IsNullOrWhiteSpace(val))
                {
                    parts.Add($"{prop.Name}: {val}");
                }
            }
            return string.Join("; ", parts.Take(6));
        }
        catch
        {
            return string.Empty;
        }
    }

    [GeneratedRegex(@"(?:duoi|nho hon|toi da|<=|<|tam|khoang)\s*(?<num>\d+(?:[.,]\d+)?)\s*(?<unit>k|nghin|ngan|tr|trieu|d|vnd)?", RegexOptions.IgnoreCase)]
    private static partial Regex MaxPriceRegex();

    [GeneratedRegex(@"(?:tren|tu|lon hon|>=|>)\s*(?<num>\d+(?:[.,]\d+)?)\s*(?<unit>k|nghin|ngan|tr|trieu|d|vnd)?", RegexOptions.IgnoreCase)]
    private static partial Regex MinPriceRegex();

    [GeneratedRegex(@"[^a-z0-9]+")]
    private static partial Regex TokenSplitRegex();
}
