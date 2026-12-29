using System.Globalization;
using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Encodings.Web;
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
    private const int MaxHistoryTurnLength = 400;
    private const int MaxProductCards = 4;
    private const int MaxGeminiCatalogItems = 24;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        PropertyNameCaseInsensitive = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    private static readonly string[] DefaultSuggestions =
    [
        "Đặc sản miền Nam đạt GlobalGAP?",
        "Gợi ý quà biếu dưới 200k",
        "Có loại trà hoặc cà phê nào ngon?",
        "Cách kiểm tra tem QR an toàn?"
    ];

    private static readonly IReadOnlyDictionary<string, string[]> SynonymGroups =
        new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            ["tra"] = ["che", "tra"],
            ["che"] = ["tra", "che"],
            ["cafe"] = ["ca", "phe", "coffee", "arabica", "robusta"],
            ["coffee"] = ["ca", "phe", "cafe", "arabica", "robusta"],
            ["phe"] = ["ca", "cafe", "coffee", "arabica", "robusta"],
            ["organic"] = ["huu", "co"],
            ["say"] = ["kho", "deo", "say"],
            ["hat"] = ["sen", "macca", "hat"],
            ["cam"] = ["quyt", "cam"],
            ["quyt"] = ["cam", "quyt"],
            ["trai"] = ["xoai", "vai", "cam", "quyt", "dau", "trai"],
            ["qua"] = ["xoai", "vai", "cam", "quyt", "dau", "qua"]
        };

    public async Task<AssistantChatResponse> ChatAsync(AssistantChatRequest request, CancellationToken ct = default)
    {
        var message = NormalizeIncomingMessage(request.Message);
        var sanitizedHistory = SanitizeHistory(request.History);
        var normalized = NormalizeText(message);

        // Fast-path greetings & polite acknowledgments without hitting DB or burning Gemini tokens
        var fastSmallTalk = TryBuildSmallTalkResponse(normalized);
        if (fastSmallTalk is not null && string.IsNullOrWhiteSpace(geminiOptions.Value.ApiKey))
        {
            return fastSmallTalk;
        }

        var requestedBatchCode = TryExtractBatchCode(message);
        var batchLookup = requestedBatchCode is not null
            ? await LookupBatchByCodeAsync(requestedBatchCode, ct)
            : null;
        var catalog = await LoadSellableCatalogAsync(ct);

        var options = geminiOptions.Value;
        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            var geminiResponse = await TryAskGeminiAsync(
                message,
                request.CurrentProductId,
                sanitizedHistory,
                catalog,
                requestedBatchCode,
                batchLookup,
                options,
                ct);
            if (geminiResponse is not null)
            {
                return geminiResponse;
            }
        }

        if (requestedBatchCode is not null)
        {
            return batchLookup is not null
                ? BuildBatchLookupResponse(batchLookup, catalog)
                : BuildBatchNotFoundResponse(requestedBatchCode);
        }

        return BuildFallbackResponse(message, request.CurrentProductId, sanitizedHistory, catalog);
    }

    public async IAsyncEnumerable<AssistantStreamChunk> StreamChatAsync(
        AssistantChatRequest request,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var message = NormalizeIncomingMessage(request.Message);
        var sanitizedHistory = SanitizeHistory(request.History);
        var normalized = NormalizeText(message);

        var options = geminiOptions.Value;
        var fastSmallTalk = TryBuildSmallTalkResponse(normalized);
        if (fastSmallTalk is not null && string.IsNullOrWhiteSpace(options.ApiKey))
        {
            await foreach (var chunk in EmitWordBurstsAsync(fastSmallTalk, ct))
            {
                yield return chunk;
            }
            yield break;
        }

        var requestedBatchCode = TryExtractBatchCode(message);
        var batchLookup = requestedBatchCode is not null
            ? await LookupBatchByCodeAsync(requestedBatchCode, ct)
            : null;
        var catalog = await LoadSellableCatalogAsync(ct);

        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            var streamed = false;
            var emittedAny = false;
            AssistantChatResponse? finalGemini = null;

            await foreach (var chunk in TryStreamGeminiAsync(
                message,
                request.CurrentProductId,
                sanitizedHistory,
                catalog,
                requestedBatchCode,
                batchLookup,
                options,
                ct))
            {
                if (chunk.EventType == "delta" && !string.IsNullOrEmpty(chunk.DeltaText))
                {
                    emittedAny = true;
                    yield return chunk;
                }
                else if (chunk.EventType == "final" && chunk.FinalResponse is not null)
                {
                    finalGemini = chunk.FinalResponse;
                    streamed = true;
                }
            }

            if (streamed && finalGemini is not null)
            {
                yield return new AssistantStreamChunk("final", null, finalGemini);
                yield break;
            }

            if (emittedAny)
            {
                // Stream cut off mid-reply; compute safe fallback final response
                var recovery = requestedBatchCode is not null
                    ? (batchLookup is not null
                        ? BuildBatchLookupResponse(batchLookup, catalog)
                        : BuildBatchNotFoundResponse(requestedBatchCode))
                    : BuildFallbackResponse(message, request.CurrentProductId, sanitizedHistory, catalog);
                yield return new AssistantStreamChunk("final", null, recovery);
                yield break;
            }
        }

        var fallback = requestedBatchCode is not null
            ? (batchLookup is not null
                ? BuildBatchLookupResponse(batchLookup, catalog)
                : BuildBatchNotFoundResponse(requestedBatchCode))
            : BuildFallbackResponse(message, request.CurrentProductId, sanitizedHistory, catalog);

        await foreach (var chunk in EmitWordBurstsAsync(fallback, ct))
        {
            yield return chunk;
        }
    }

    private static string NormalizeIncomingMessage(string? rawMessage)
    {
        var message = rawMessage?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(message))
        {
            throw new BusinessRuleException("Vui lòng nhập câu hỏi để trợ lý hỗ trợ bạn.", "ASSISTANT_EMPTY_MESSAGE");
        }

        return message.Length > MaxMessageLength ? message[..MaxMessageLength] : message;
    }

    private static List<AssistantHistoryMessage> SanitizeHistory(IReadOnlyList<AssistantHistoryMessage>? history)
    {
        if (history is not { Count: > 0 })
        {
            return [];
        }

        var result = new List<AssistantHistoryMessage>(MaxHistoryTurns);
        foreach (var turn in history.TakeLast(MaxHistoryTurns))
        {
            if (string.IsNullOrWhiteSpace(turn.Content)) continue;

            var cleaned = ControlCharsRegex().Replace(turn.Content.Trim(), " ");
            cleaned = cleaned.Replace("CATALOG_JSON", "[catalog]", StringComparison.OrdinalIgnoreCase)
                .Replace("system_instruction", "[system]", StringComparison.OrdinalIgnoreCase);

            if (cleaned.Length > MaxHistoryTurnLength)
            {
                cleaned = cleaned[..MaxHistoryTurnLength];
            }

            var role = string.Equals(turn.Role, "assistant", StringComparison.OrdinalIgnoreCase)
                || string.Equals(turn.Role, "model", StringComparison.OrdinalIgnoreCase)
                ? "model"
                : "user";

            result.Add(new AssistantHistoryMessage(role, cleaned));
        }

        return result;
    }

    private sealed record BatchGroundTruth(
        string BatchCode,
        decimal UnitPrice,
        decimal AvailableQuantity,
        DateOnly PlantingDate,
        DateTimeOffset? HarvestedAt,
        DateTimeOffset? SafeHarvestDate,
        DateOnly? ExpiryDate);

    private sealed record CertGroundTruth(
        string Name,
        string CertificateNumber,
        string IssuingAuthority,
        DateOnly ExpiryDate);

    private sealed record ReviewGroundTruth(
        int Rating,
        string Comment);

    private sealed record CatalogContextItem(
        AssistantProductCardDto Card,
        string Description,
        string MetadataSummary,
        string CooperativeAddress,
        IReadOnlyList<BatchGroundTruth> ActiveBatches,
        IReadOnlyList<CertGroundTruth> CertificationDetails,
        IReadOnlyList<ReviewGroundTruth> RecentReviews,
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
                CoopAddress = c.Address,
                ProvinceName = pr.Name,
                RegionId = r.Id,
                RegionName = r.Name
            }
        ).ToListAsync(ct);

        if (rows.Count == 0)
        {
            return [];
        }

        var productIds = rows.Select(x => x.Id).ToList();
        var coopIds = rows.Select(x => x.CoopId).Distinct().ToList();

        var sellableBatches = await db.HarvestBatches.AsNoTracking()
            .Where(b => productIds.Contains(b.ProductId)
                && b.Status == BatchStatus.Harvested
                && b.AvailableQuantity > 0
                && b.ExpiryDate >= today)
            .Select(b => new
            {
                b.Id,
                b.ProductId,
                b.BatchCode,
                b.UnitPrice,
                b.AvailableQuantity,
                b.PlantingDate,
                b.HarvestedAt,
                b.SafeHarvestDate,
                b.ExpiryDate
            })
            .ToListAsync(ct);

        var batchAgg = sellableBatches
            .GroupBy(b => b.ProductId)
            .ToDictionary(
                g => g.Key,
                g =>
                {
                    var ordered = g.OrderBy(x => x.UnitPrice).ThenBy(x => x.ExpiryDate).ToList();
                    var best = ordered[0];
                    return new
                    {
                        MinPrice = best.UnitPrice,
                        TotalQty = g.Sum(x => x.AvailableQuantity),
                        DefaultBatchId = best.Id,
                        DefaultBatchCode = best.BatchCode,
                        Batches = ordered.Select(x => new BatchGroundTruth(
                            x.BatchCode,
                            x.UnitPrice,
                            x.AvailableQuantity,
                            x.PlantingDate,
                            x.HarvestedAt,
                            x.SafeHarvestDate,
                            x.ExpiryDate)).ToList()
                    };
                });

        var certMap = (await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where coopIds.Contains(cc.CooperativeId)
                && cc.Status == VerificationStatus.Approved
                && cc.ExpiryDate >= today
            select new
            {
                cc.CooperativeId,
                cert.Name,
                cc.CertificateNumber,
                cert.IssuingAuthority,
                cc.ExpiryDate
            }
        ).ToListAsync(ct))
        .GroupBy(x => x.CooperativeId)
        .ToDictionary(
            g => g.Key,
            g => (IReadOnlyList<CertGroundTruth>)g
                .Select(x => new CertGroundTruth(
                    NormalizeCertLabel(x.Name),
                    x.CertificateNumber,
                    NormalizeCertLabel(x.IssuingAuthority),
                    x.ExpiryDate))
                .ToList());

        var reviewRows = await db.Reviews.AsNoTracking()
            .Where(r => productIds.Contains(r.ProductId))
            .Select(r => new { r.ProductId, r.Rating, r.Comment, r.CreatedAt })
            .ToListAsync(ct);

        var reviewAgg = reviewRows
            .GroupBy(r => r.ProductId)
            .ToDictionary(
                g => g.Key,
                g => new
                {
                    Avg = g.Average(r => (double)r.Rating),
                    Count = g.Count(),
                    Recent = g
                        .OrderByDescending(r => r.CreatedAt)
                        .Where(r => !string.IsNullOrWhiteSpace(r.Comment))
                        .Take(2)
                        .Select(r => new ReviewGroundTruth(
                            r.Rating,
                            r.Comment.Length > 120 ? r.Comment[..120] + "..." : r.Comment))
                        .ToList()
                });

        var result = new List<CatalogContextItem>(rows.Count);
        foreach (var row in rows)
        {
            batchAgg.TryGetValue(row.Id, out var batch);
            certMap.TryGetValue(row.CoopId, out var certDetails);
            reviewAgg.TryGetValue(row.Id, out var rev);

            var certDetailList = certDetails ?? [];
            var certNames = certDetailList.Select(c => c.Name).Distinct().ToList();
            var price = batch?.MinPrice ?? row.BasePrice;
            var qty = batch?.TotalQty ?? 0m;
            var primaryImage = ExtractPrimaryImageUrl(row.MetadataJson);
            var metadataSummary = ExtractMetadataSummary(row.MetadataJson);
            var activeBatches = (IReadOnlyList<BatchGroundTruth>)(batch?.Batches ?? []);
            var recentReviews = (IReadOnlyList<ReviewGroundTruth>)(rev?.Recent ?? []);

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
                certNames,
                rev is not null ? Math.Round(rev.Avg, 1) : 0,
                rev?.Count ?? 0,
                primaryImage,
                batch?.DefaultBatchId,
                batch?.DefaultBatchCode,
                row.RegionId);

            var batchCodesText = string.Join(' ', activeBatches.Select(b => b.BatchCode));
            var certNumbersText = string.Join(' ', certDetailList.Select(c => c.CertificateNumber));
            var searchBlob = NormalizeText(
                $"{row.Name} {row.Category} {row.Description} {row.CoopName} {row.CoopAddress} {row.ProvinceName} {row.RegionName} {string.Join(' ', certNames)} {certNumbersText} {batchCodesText} {metadataSummary}");

            result.Add(new CatalogContextItem(
                card,
                row.Description,
                metadataSummary,
                row.CoopAddress,
                activeBatches,
                certDetailList,
                recentReviews,
                searchBlob));
        }

        return result;
    }

    private static string? TryExtractBatchCode(string message)
    {
        var match = BatchCodeRegex().Match(message);
        return match.Success ? match.Value.Trim().ToUpperInvariant() : null;
    }

    private async Task<AssistantBatchLookupDto?> LookupBatchByCodeAsync(string code, CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);

        var row = await (
            from b in db.HarvestBatches.AsNoTracking()
            join p in db.Products.AsNoTracking() on b.ProductId equals p.Id
            join c in db.Cooperatives.AsNoTracking() on b.CooperativeId equals c.Id
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            where b.BatchCode.ToUpper() == code
            select new
            {
                b.Id,
                b.BatchCode,
                b.ProductId,
                ProductName = p.Name,
                CoopName = c.Name,
                CoopAddress = c.Address,
                ProvinceName = pr.Name,
                b.Status,
                b.RecallReason,
                b.PlantingDate,
                b.HarvestedAt,
                b.ExpiryDate,
                b.SafeHarvestDate,
                b.AvailableQuantity,
                b.UnitPrice,
                p.Unit,
                LogCount = db.FarmingLogs.Count(l => l.BatchId == b.Id)
            }
        ).FirstOrDefaultAsync(ct);

        if (row is null)
        {
            return null;
        }

        var recentLogs = await db.FarmingLogs.AsNoTracking()
            .Where(l => l.BatchId == row.Id)
            .OrderBy(l => l.SequenceNo)
            .Take(8)
            .Select(l => new AssistantFarmingLogSummaryDto(
                l.SequenceNo,
                l.ActivityType.ToString(),
                l.Description,
                l.MaterialName,
                l.QuarantineDays,
                l.OccurredAt,
                l.IsLocked))
            .ToListAsync(ct);

        var isRecalled = row.Status == BatchStatus.Recall;
        var isExpired = row.Status == BatchStatus.Expired || (row.ExpiryDate.HasValue && row.ExpiryDate.Value < today);

        return new AssistantBatchLookupDto(
            row.Id,
            row.BatchCode,
            row.ProductId,
            row.ProductName,
            row.CoopName,
            row.ProvinceName,
            row.Status.ToString(),
            isRecalled,
            row.RecallReason,
            isExpired,
            row.ExpiryDate,
            row.SafeHarvestDate,
            row.AvailableQuantity,
            row.UnitPrice,
            row.Unit,
            row.LogCount,
            row.CoopAddress,
            row.PlantingDate,
            row.HarvestedAt,
            recentLogs);
    }

    private static AssistantChatResponse BuildBatchNotFoundResponse(string requestedBatchCode)
    {
        return new AssistantChatResponse(
            $"Mình đã kiểm tra trực tiếp trên hệ thống AgriTrace OCOP nhưng **không tìm thấy mã lô `{requestedBatchCode}`**. Bạn vui lòng kiểm tra lại ký tự in trên tem QR (ví dụ `DT-XOAI-001`) hoặc quét trực tiếp tại mục **Tra cứu QR** nhé!",
            [],
            [
                "Cách kiểm tra tem QR an toàn?",
                "Hệ thống hiện có bao nhiêu sản phẩm?",
                "Gợi ý quà biếu dưới 200k"
            ],
            "fallback",
            null);
    }

    private static AssistantChatResponse BuildBatchLookupResponse(
        AssistantBatchLookupDto batch,
        List<CatalogContextItem> catalog)
    {
        var matchingCard = catalog.FirstOrDefault(x => x.Card.ProductId == batch.ProductId)?.Card;
        var cards = matchingCard is not null && !batch.IsRecalled && !batch.IsExpired
            ? new List<AssistantProductCardDto> { matchingCard }
            : [];

        string reply;
        if (batch.IsRecalled)
        {
            var reason = string.IsNullOrWhiteSpace(batch.RecallReason)
                ? "đang trong diện kiểm tra an toàn"
                : batch.RecallReason;
            reply = $"**Cảnh báo thu hồi** với mã lô **{batch.BatchCode}** ({batch.ProductName} — {batch.CooperativeName}, {batch.ProvinceName}): lô hàng này đã bị thu hồi ({reason}). Bạn vui lòng không sử dụng và mở trang Tra cứu QR để xem chi tiết thông báo thu hồi.";
        }
        else if (batch.IsExpired)
        {
            var exp = batch.ExpiryDate?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture) ?? "không rõ";
            reply = $"Mã lô **{batch.BatchCode}** ({batch.ProductName} — {batch.CooperativeName}) đã hết hạn sử dụng từ ngày **{exp}**. Bạn nên chọn lô thu hoạch mới hơn nhé!";
        }
        else
        {
            var exp = batch.ExpiryDate?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture) ?? "chưa cập nhật";
            var phiNote = batch.SafeHarvestDate.HasValue
                ? $"đạt chuẩn an toàn cách ly PHI (thu hoạch an toàn từ {batch.SafeHarvestDate.Value:dd/MM/yyyy})"
                : "đã ghi nhận nhật ký canh tác minh bạch";
            var harvestNote = batch.HarvestedAt.HasValue
                ? $" thu hoạch ngày **{batch.HarvestedAt.Value:dd/MM/yyyy}**,"
                : string.Empty;
            var logsPreview = batch.RecentLogs is { Count: > 0 }
                ? "\n- Nhật ký ghi nhận: " + string.Join("; ", batch.RecentLogs.Take(3).Select(l =>
                    string.IsNullOrWhiteSpace(l.MaterialName)
                        ? $"{l.OccurredAt:dd/MM/yyyy}: {l.Description}"
                        : $"{l.OccurredAt:dd/MM/yyyy}: {l.Description} ({l.MaterialName}, cách ly {l.QuarantineDays} ngày)"))
                : string.Empty;
            reply = $"Mã lô **{batch.BatchCode}** hợp lệ — **{batch.ProductName}** từ **{batch.CooperativeName}** ({batch.CooperativeAddress ?? batch.ProvinceName}). Lô hàng có **{batch.FarmingLogCount} bản ghi nhật ký**,{harvestNote} {phiNote}, HSD đến **{exp}**, còn **{batch.AvailableQuantity:0.##} {batch.Unit}** (giá **{FormatVnd(batch.UnitPrice)}/{batch.Unit}**).{logsPreview}";
        }

        return new AssistantChatResponse(
            reply,
            cards,
            [
                $"Sản phẩm {batch.ProductName} bảo quản thế nào?",
                "Phí giao hàng tính thế nào?",
                "Gợi ý đặc sản tương tự dưới 200k"
            ],
            "fallback",
            batch);
    }

    private List<CatalogContextItem> SelectTopKCatalogForPrompt(
        string message,
        Guid? currentProductId,
        List<AssistantHistoryMessage> history,
        List<CatalogContextItem> catalog)
    {
        if (catalog.Count <= MaxGeminiCatalogItems)
        {
            return catalog;
        }

        var combinedText = NormalizeText(
            $"{message} {string.Join(' ', history.Where(h => h.Role == "user").TakeLast(2).Select(h => h.Content))}");
        var tokens = ExpandWithSynonyms(ExtractKeywords(combinedText));

        var scored = catalog
            .Select(item =>
            {
                var score = 0;
                if (currentProductId.HasValue && item.Card.ProductId == currentProductId.Value)
                {
                    score += 100;
                }
                foreach (var token in tokens)
                {
                    if (item.NormalizedSearchText.Contains(token, StringComparison.Ordinal))
                    {
                        score += 3;
                    }
                }
                if (combinedText.Contains("bac") && NormalizeText(item.Card.RegionName).Contains("bac")) score += 4;
                if (combinedText.Contains("trung") && NormalizeText(item.Card.RegionName).Contains("trung")) score += 4;
                if (combinedText.Contains("nam") && NormalizeText(item.Card.RegionName).Contains("nam")) score += 4;
                return new { Item = item, Score = score };
            })
            .OrderByDescending(x => x.Score)
            .ThenByDescending(x => x.Item.Card.AverageRating)
            .Take(MaxGeminiCatalogItems)
            .Select(x => x.Item)
            .ToList();

        return scored;
    }

    private object BuildDbStatsSnapshot(List<CatalogContextItem> catalog)
    {
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);
        var byRegion = catalog
            .GroupBy(x => x.Card.RegionName)
            .OrderBy(g => g.Key)
            .Select(g => new { region = g.Key, productCount = g.Count() })
            .ToList();

        var cooperatives = catalog
            .GroupBy(x => new { x.Card.CooperativeName, x.Card.ProvinceName, x.Card.RegionName, x.CooperativeAddress })
            .OrderBy(g => g.Key.CooperativeName)
            .Select(g => new
            {
                name = g.Key.CooperativeName,
                province = g.Key.ProvinceName,
                region = g.Key.RegionName,
                address = g.Key.CooperativeAddress,
                productCount = g.Count()
            })
            .ToList();

        var cheapest = catalog.OrderBy(x => x.Card.Price).FirstOrDefault();
        var mostExpensive = catalog.OrderByDescending(x => x.Card.Price).FirstOrDefault();
        var highestRated = catalog
            .Where(x => x.Card.ReviewCount > 0)
            .OrderByDescending(x => x.Card.AverageRating)
            .ThenByDescending(x => x.Card.ReviewCount)
            .FirstOrDefault();

        return new
        {
            currentDate = today.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
            totalSellableProducts = catalog.Count,
            totalActiveBatches = catalog.Sum(x => x.ActiveBatches.Count),
            totalApprovedCooperatives = cooperatives.Count,
            productsByRegion = byRegion,
            cooperatives,
            cheapestProduct = cheapest is null ? null : new { name = cheapest.Card.Name, priceVnd = cheapest.Card.Price, unit = cheapest.Card.Unit },
            mostExpensiveProduct = mostExpensive is null ? null : new { name = mostExpensive.Card.Name, priceVnd = mostExpensive.Card.Price, unit = mostExpensive.Card.Unit },
            highestRatedProduct = highestRated is null ? null : new { name = highestRated.Card.Name, rating = highestRated.Card.AverageRating, reviewCount = highestRated.Card.ReviewCount },
            sampleBatchCodes = catalog
                .SelectMany(x => x.ActiveBatches.Select(b => b.BatchCode))
                .Distinct()
                .Take(6)
                .ToList()
        };
    }

    private object BuildGeminiRequestBody(
        string userMessage,
        Guid? currentProductId,
        List<AssistantHistoryMessage> history,
        List<CatalogContextItem> catalog,
        string? requestedBatchCode,
        AssistantBatchLookupDto? batchLookup)
    {
        var dbStats = BuildDbStatsSnapshot(catalog);
        var promptCatalog = SelectTopKCatalogForPrompt(userMessage, currentProductId, history, catalog);
        var catalogPayload = promptCatalog.Select(x => new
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
            cooperativeAddress = x.CooperativeAddress,
            certifications = x.CertificationDetails.Select(c => new
            {
                name = c.Name,
                certificateNumber = c.CertificateNumber,
                issuingAuthority = c.IssuingAuthority,
                expiryDate = c.ExpiryDate.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)
            }),
            activeBatches = x.ActiveBatches.Select(b => new
            {
                batchCode = b.BatchCode,
                unitPriceVnd = b.UnitPrice,
                availableQuantity = b.AvailableQuantity,
                plantingDate = b.PlantingDate.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
                harvestedAt = b.HarvestedAt?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
                safeHarvestDate = b.SafeHarvestDate?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
                expiryDate = b.ExpiryDate?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)
            }),
            rating = x.Card.AverageRating,
            reviewCount = x.Card.ReviewCount,
            recentReviews = x.RecentReviews.Select(r => new { rating = r.Rating, comment = r.Comment }),
            description = x.Description,
            details = x.MetadataSummary
        });

        var currentProductNote = currentProductId.HasValue
            ? catalog.FirstOrDefault(x => x.Card.ProductId == currentProductId.Value) is { } focused
                ? $"Khách hàng hiện đang mở trang chi tiết sản phẩm: {focused.Card.Name} (id: {focused.Card.ProductId}). Nếu khách hỏi 'sản phẩm này', 'món này', hãy ưu tiên trả lời đúng sản phẩm này."
                : string.Empty
            : string.Empty;

        var batchNote = batchLookup is not null
            ? $"DỮ LIỆU TRA CỨU LÔ HÀNG THỰC TẾ TỪ DB: {JsonSerializer.Serialize(batchLookup, JsonOptions)}. Hãy trả lời chính xác từng con số, ngày tháng, địa chỉ HTX và nhật ký canh tác theo dữ liệu này (đặc biệt cảnh báo rõ nếu bị thu hồi hoặc hết hạn)."
            : requestedBatchCode is not null
                ? $"KHÁCH HỎI MÃ LÔ '{requestedBatchCode}' NHƯNG KHÔNG TỒN TẠI TRONG DATABASE THẬT. Hãy thông báo rõ mã lô `{requestedBatchCode}` không có trên hệ thống AgriTrace OCOP, khuyên khách kiểm tra lại tem QR, tuyệt đối KHÔNG bịa thông tin lô hàng và để `productIds: []`."
                : string.Empty;

        var systemInstruction = $$"""
            Bạn là Magri — Trợ lý Tư vấn Nông sản của nền tảng AgriTrace OCOP (chuyên đặc sản 3 miền Việt Nam đạt chuẩn VietGAP, GlobalGAP, OCOP, Hữu cơ có truy xuất nguồn gốc tem QR và kiểm soát thời gian cách ly PHI).
            Quy tắc CHÍNH XÁC DỮ LIỆU THẬT (bắt buộc tuyệt đối):
            1. CHỈ sử dụng dữ liệu có thật trong `DB_STATS_JSON`, `CATALOG_JSON` và `DỮ LIỆU TRA CỨU LÔ HÀNG` bên dưới. Tuyệt đối KHÔNG bịa tên sản phẩm, giá, tồn kho, mã lô, hạn sử dụng, số chứng nhận, địa chỉ HTX, thời gian giao hàng, khuyến mãi hay cách bảo quản nếu dữ liệu JSON không ghi.
            2. Nếu khách hỏi sản phẩm KHÔNG có trong `CATALOG_JSON`, hoặc hỏi thuộc tính mà dữ liệu không có, hãy trả lời thẳng là "hiện hệ thống AgriTrace OCOP chưa có sản phẩm/thông tin này" rồi mới gợi ý sản phẩm thật tương tự (nếu phù hợp).
            3. Khi nêu số liệu (tổng số sản phẩm, số lượng theo miền, giá, tồn kho, mã lô, ngày thu hoạch, HSD, số chứng nhận, đánh giá), phải chép CHÍNH XÁC từng con số từ JSON. Nếu `reviewCount == 0`, phải nói rõ là "chưa có đánh giá từ khách hàng", KHÔNG bịa số sao.
            4. Chỉ đưa UUID vào `productIds` khi khách thực sự đang hỏi tìm, gợi ý, so sánh, kiểm tra giá/tồn kho hoặc hỏi về sản phẩm cụ thể CÓ THẬT trong `CATALOG_JSON`. Nếu khách chỉ chào hỏi, trò chuyện chung, hỏi thống kê tổng quan không nêu món cụ thể, hỏi mã lô không tồn tại, hoặc hỏi chính sách/tem QR/vận chuyển thì để `productIds: []`.
            5. Luôn viết "GlobalGAP" (không viết "GlobalG.A.P."). Không nhắc các thuật ngữ mã hóa kỹ thuật như SHA-256 hay HMAC.
            6. Phí giao hàng AgriTrace: nội miền 25.000đ, liền kề 40.000đ, xuyên Việt 55.000đ, miễn phí vận chuyển cho đơn từ 500.000đ.
            7. Trả lời bằng tiếng Việt thân thiện, tự nhiên, ngắn gọn, đi thẳng vào câu hỏi của khách. Có thể dùng **in đậm** cho tên sản phẩm/giá/mã lô để dễ đọc. Với câu giao tiếp xã giao ngắn như "OK", "Cảm ơn", "Tạm biệt", chỉ đáp lại nhẹ nhàng 1-2 câu và để `productIds: []`, `suggestedQuestions: []`.
            8. BẮT BUỘC trả về JSON hợp lệ theo đúng schema sau (không kèm markdown):
            {
              "reply": "Câu trả lời chính xác, tự nhiên bằng tiếng Việt",
              "productIds": ["uuid-sản-phẩm-liên-quan-tối-đa-4-món-hoặc-rỗng"],
              "suggestedQuestions": ["0 đến 3 câu hỏi ngắn tiếp theo nếu thực sự cần gợi ý"]
            }
            {{currentProductNote}}
            {{batchNote}}

            DB_STATS_JSON:
            {{JsonSerializer.Serialize(dbStats, JsonOptions)}}

            CATALOG_JSON:
            {{JsonSerializer.Serialize(catalogPayload, JsonOptions)}}
            """;

        var contents = new List<object>(history.Count + 1);
        foreach (var turn in history)
        {
            contents.Add(new
            {
                role = turn.Role,
                parts = new[] { new { text = turn.Content } }
            });
        }

        contents.Add(new
        {
            role = "user",
            parts = new[] { new { text = userMessage } }
        });

        return new
        {
            system_instruction = new
            {
                parts = new[] { new { text = systemInstruction } }
            },
            contents,
            generationConfig = new
            {
                temperature = 0.1,
                maxOutputTokens = 1024,
                responseMimeType = "application/json"
            }
        };
    }

    private async Task<AssistantChatResponse?> TryAskGeminiAsync(
        string userMessage,
        Guid? currentProductId,
        List<AssistantHistoryMessage> history,
        List<CatalogContextItem> catalog,
        string? requestedBatchCode,
        AssistantBatchLookupDto? batchLookup,
        GeminiOptions options,
        CancellationToken ct)
    {
        try
        {
            var baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
                ? "https://generativelanguage.googleapis.com/v1beta"
                : options.BaseUrl.TrimEnd('/');
            var model = string.IsNullOrWhiteSpace(options.Model)
                ? "gemini-2.5-flash-lite"
                : options.Model.Trim();
            var endpoint = $"{baseUrl}/models/{Uri.EscapeDataString(model)}:generateContent";

            var requestBody = BuildGeminiRequestBody(userMessage, currentProductId, history, catalog, requestedBatchCode, batchLookup);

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
                return ParseGeminiStructuredPayload(textPayload, catalog, batchLookup);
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

    private async IAsyncEnumerable<AssistantStreamChunk> TryStreamGeminiAsync(
        string userMessage,
        Guid? currentProductId,
        List<AssistantHistoryMessage> history,
        List<CatalogContextItem> catalog,
        string? requestedBatchCode,
        AssistantBatchLookupDto? batchLookup,
        GeminiOptions options,
        [EnumeratorCancellation] CancellationToken ct)
    {
        var baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
            ? "https://generativelanguage.googleapis.com/v1beta"
            : options.BaseUrl.TrimEnd('/');
        var model = string.IsNullOrWhiteSpace(options.Model)
            ? "gemini-2.5-flash-lite"
            : options.Model.Trim();
        var endpoint = $"{baseUrl}/models/{Uri.EscapeDataString(model)}:streamGenerateContent?alt=sse";
        var requestBody = BuildGeminiRequestBody(userMessage, currentProductId, history, catalog, requestedBatchCode, batchLookup);

        using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeoutCts.CancelAfter(TimeSpan.FromSeconds(Math.Clamp(options.TimeoutSeconds, 6, 30)));

        HttpResponseMessage? httpRes = null;
        try
        {
            using var httpReq = new HttpRequestMessage(HttpMethod.Post, endpoint)
            {
                Content = JsonContent.Create(requestBody, options: JsonOptions)
            };
            httpReq.Headers.Add("x-goog-api-key", options.ApiKey.Trim());
            httpRes = await httpClient.SendAsync(httpReq, HttpCompletionOption.ResponseHeadersRead, timeoutCts.Token);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            logger.LogWarning(ex, "Gemini SSE stream request failed; falling back.");
            yield break;
        }

        if (httpRes is null)
        {
            yield break;
        }

        using (httpRes)
        {
            if (!httpRes.IsSuccessStatusCode)
            {
                logger.LogWarning("Gemini SSE stream returned status {StatusCode}; falling back.", (int)httpRes.StatusCode);
                yield break;
            }

            await using var stream = await httpRes.Content.ReadAsStreamAsync(timeoutCts.Token);
            using var reader = new StreamReader(stream, Encoding.UTF8);

            var fullJsonBuffer = new StringBuilder();
            var emittedReplyChars = 0;

            while (!timeoutCts.IsCancellationRequested)
            {
                string? line;
                try
                {
                    line = await reader.ReadLineAsync(timeoutCts.Token);
                }
                catch
                {
                    break;
                }

                if (line is null) break;
                if (!line.StartsWith("data:", StringComparison.Ordinal)) continue;

                var dataJson = line[5..].Trim();
                if (string.IsNullOrEmpty(dataJson) || dataJson == "[DONE]") continue;

                string? partText;
                try
                {
                    partText = ExtractGeminiCandidateText(dataJson);
                }
                catch
                {
                    continue;
                }

                if (string.IsNullOrEmpty(partText)) continue;
                fullJsonBuffer.Append(partText);

                var currentPartialReply = ExtractPartialReplyField(fullJsonBuffer.ToString());
                if (currentPartialReply.Length > emittedReplyChars)
                {
                    var delta = NormalizeCertLabel(currentPartialReply[emittedReplyChars..]);
                    emittedReplyChars = currentPartialReply.Length;
                    if (!string.IsNullOrEmpty(delta))
                    {
                        yield return new AssistantStreamChunk("delta", delta);
                    }
                }
            }

            var finalPayload = ParseGeminiStructuredPayload(fullJsonBuffer.ToString(), catalog, batchLookup);
            if (finalPayload is not null)
            {
                yield return new AssistantStreamChunk("final", null, finalPayload);
            }
        }
    }

    private static async IAsyncEnumerable<AssistantStreamChunk> EmitWordBurstsAsync(
        AssistantChatResponse response,
        [EnumeratorCancellation] CancellationToken ct)
    {
        var words = response.Reply.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        const int burstSize = 4;
        for (var i = 0; i < words.Length; i += burstSize)
        {
            ct.ThrowIfCancellationRequested();
            var count = Math.Min(burstSize, words.Length - i);
            var prefix = i == 0 ? string.Empty : " ";
            var chunkText = prefix + string.Join(' ', words, i, count);
            yield return new AssistantStreamChunk("delta", chunkText);
            if (i + burstSize < words.Length)
            {
                await Task.Delay(18, ct);
            }
        }

        yield return new AssistantStreamChunk("final", null, response);
    }

    private AssistantChatResponse? ParseGeminiStructuredPayload(
        string? textPayload,
        List<CatalogContextItem> catalog,
        AssistantBatchLookupDto? batchLookup)
    {
        if (string.IsNullOrWhiteSpace(textPayload))
        {
            logger.LogWarning("Gemini API returned empty candidate text; falling back to local catalog assistant.");
            return null;
        }

        var cleanedJson = StripCodeFence(textPayload);
        GeminiStructuredPayload? structured;
        try
        {
            structured = JsonSerializer.Deserialize<GeminiStructuredPayload>(cleanedJson, JsonOptions);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Gemini structured payload could not be parsed; falling back to local catalog assistant.");
            return null;
        }

        if (structured is null || string.IsNullOrWhiteSpace(structured.Reply))
        {
            logger.LogWarning("Gemini structured payload missing reply; falling back to local catalog assistant.");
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
            "gemini",
            batchLookup);
    }

    private static string ExtractPartialReplyField(string raw)
    {
        var match = ReplyKeyRegex().Match(raw);
        if (!match.Success) return string.Empty;

        var start = match.Index + match.Length;
        var sb = new StringBuilder(raw.Length - start);
        for (var i = start; i < raw.Length; i++)
        {
            var ch = raw[i];
            if (ch == '"')
            {
                break;
            }

            if (ch == '\\')
            {
                if (i + 1 >= raw.Length) break;
                var next = raw[++i];
                switch (next)
                {
                    case '"': sb.Append('"'); break;
                    case '\\': sb.Append('\\'); break;
                    case '/': sb.Append('/'); break;
                    case 'n': sb.Append('\n'); break;
                    case 'r': sb.Append('\r'); break;
                    case 't': sb.Append('\t'); break;
                    case 'u':
                        if (i + 4 < raw.Length
                            && int.TryParse(raw.AsSpan(i + 1, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var code))
                        {
                            sb.Append((char)code);
                            i += 4;
                        }
                        else
                        {
                            return sb.ToString();
                        }
                        break;
                    default:
                        sb.Append(next);
                        break;
                }
            }
            else
            {
                sb.Append(ch);
            }
        }

        return sb.ToString();
    }

    private sealed class GeminiStructuredPayload
    {
        public string? Reply { get; set; }
        public List<string>? ProductIds { get; set; }
        public List<string>? SuggestedQuestions { get; set; }
    }

    private static AssistantChatResponse? TryBuildSmallTalkResponse(string normalized)
    {
        var isPureGreeting = normalized is "hi" or "hello" or "hey" or "xin chao" or "chao" or "chao ban" or "chao magri" or "chao agri"
            || (GreetingRegex().IsMatch(normalized) && normalized.Length <= 30 && !ContainsAny(normalized, "san pham", "bao nhieu", "gia", "con hang", "ma lo", "mua", "tim", "goi y", "phi", "ship"));

        if (ContainsAny(normalized, "lam duoc gi", "ban la ai", "giup duoc gi", "ho tro gi", "chuc nang", "gioi thieu")
            || isPureGreeting)
        {
            return new AssistantChatResponse(
                "Xin chào! Mình là **Magri** — trợ lý tư vấn đặc sản của AgriTrace OCOP. Mình có thể giúp bạn tìm đặc sản 3 miền theo ngân sách hoặc chứng nhận (VietGAP, GlobalGAP, OCOP), kiểm tra tồn kho, cách bảo quản và **tra cứu trực tiếp mã lô QR** ngay trong khung chat.",
                [],
                [
                    "Đặc sản miền Nam đạt GlobalGAP?",
                    "Gợi ý quà biếu dưới 200k",
                    "Cách kiểm tra tem QR an toàn?"
                ],
                "fallback");
        }

        if (ContainsAny(normalized, "cam on", "thank", "tks", "tam biet", "bye")
            || normalized is "ok" or "oke" or "okay" or "uk" or "um" or "uhm" or "vang" or "da" or "duoc" or "duoc roi" or "tot qua")
        {
            var reply = ContainsAny(normalized, "cam on", "thank", "tks")
                ? "Không có chi ạ! Khi nào cần Magri tư vấn thêm về đặc sản 3 miền hay kiểm tra mã lô QR, bạn cứ nhắn mình nhé."
                : ContainsAny(normalized, "tam biet", "bye")
                    ? "Tạm biệt bạn! Chúc bạn một ngày thật vui và chọn được đặc sản ưng ý tại AgriTrace OCOP nhé."
                    : "Dạ vâng! Nếu bạn cần Magri tìm thêm đặc sản theo vùng miền, ngân sách hoặc tra cứu mã lô hàng thì cứ nhắn nhé.";

            return new AssistantChatResponse(reply, [], [], "fallback");
        }

        return null;
    }

    private static AssistantChatResponse BuildFallbackResponse(
        string message,
        Guid? currentProductId,
        List<AssistantHistoryMessage> history,
        List<CatalogContextItem> catalog)
    {
        var normalized = NormalizeText(message);

        var smallTalk = TryBuildSmallTalkResponse(normalized);
        if (smallTalk is not null)
        {
            return smallTalk;
        }

        if (catalog.Count == 0)
        {
            return new AssistantChatResponse(
                "Hiện chưa có lô sản phẩm nào đang mở bán trên hệ thống. Bạn vui lòng quay lại sau ít phút nhé.",
                [],
                DefaultSuggestions,
                "fallback");
        }

        // 1. Contextual question about the currently viewed product
        if (currentProductId.HasValue
            && catalog.FirstOrDefault(x => x.Card.ProductId == currentProductId.Value) is { } currentItem
            && (normalized.Contains("nay") || normalized.Contains("bao quan") || normalized.Contains("ton kho")
                || normalized.Contains("con hang") || normalized.Contains("con bao nhieu") || normalized.Contains("gia")
                || normalized.Contains("han su dung") || normalized.Contains("hsd") || normalized.Contains("ma lo")))
        {
            var certsText = currentItem.Card.Certifications.Count > 0
                ? string.Join(", ", currentItem.Card.Certifications)
                : "đã kiểm duyệt";
            var primaryBatch = currentItem.ActiveBatches.FirstOrDefault();
            var batchSuffix = primaryBatch is not null
                ? $" Lô đang mở bán **`{primaryBatch.BatchCode}`** (HSD đến **{primaryBatch.ExpiryDate:dd/MM/yyyy}**)."
                : string.Empty;
            var detailSuffix = string.IsNullOrWhiteSpace(currentItem.MetadataSummary)
                ? string.Empty
                : $" Thông tin thêm: {currentItem.MetadataSummary}.";
            var reply = $"**{currentItem.Card.Name}** ({currentItem.Card.ProvinceName} - {currentItem.Card.RegionName}) hiện có giá **{FormatVnd(currentItem.Card.Price)}/{currentItem.Card.Unit}**, còn **{currentItem.Card.AvailableQuantity:0.##} {currentItem.Card.Unit}** từ **{currentItem.Card.CooperativeName}** ({currentItem.CooperativeAddress}, chứng nhận {certsText}).{batchSuffix}{detailSuffix}";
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

        // 1.5 Real-time database overview & aggregate stats question
        if (ContainsAny(normalized, "bao nhieu san pham", "co may san pham", "tong so san pham", "bao nhieu htx", "bao nhieu hop tac xa", "co may hop tac xa", "liet ke hop tac xa", "thong ke"))
        {
            var regionSummary = string.Join(", ", catalog
                .GroupBy(x => x.Card.RegionName)
                .OrderBy(g => g.Key)
                .Select(g => $"{g.Key}: **{g.Count()}**"));
            var coopCount = catalog.Select(x => x.Card.CooperativeName).Distinct().Count();
            var cheapest = catalog.OrderBy(x => x.Card.Price).First();
            var mostExpensive = catalog.OrderByDescending(x => x.Card.Price).First();
            var reply = $"Hiện hệ thống AgriTrace OCOP đang mở bán **{catalog.Count} đặc sản** từ **{coopCount} hợp tác xã** đạt chuẩn ({regionSummary}).\n- Giá thấp nhất: **{cheapest.Card.Name}** (**{FormatVnd(cheapest.Card.Price)}/{cheapest.Card.Unit}**)\n- Giá cao nhất: **{mostExpensive.Card.Name}** (**{FormatVnd(mostExpensive.Card.Price)}/{mostExpensive.Card.Unit}**)";
            return new AssistantChatResponse(
                reply,
                [],
                [
                    "Sản phẩm nào rẻ nhất?",
                    "Đặc sản miền Nam đạt GlobalGAP?",
                    "Gợi ý quà biếu dưới 200k"
                ],
                "fallback");
        }

        // 2. Pure QR / PHI / Traceability policy question (no unrelated product dump)
        var hasProductIntent = ContainsAny(normalized, "goi y", "tim", "mua", "mon nao", "loai nao", "duoi ", "tren ", "tam ", "khoang ");
        if (!hasProductIntent && ContainsAny(normalized, "qr", "truy xuat", "phi", "cach ly", "thu hoi", "tem", "kiem chung"))
        {
            return new AssistantChatResponse(
                "Mỗi lô hàng đã thu hoạch trên AgriTrace đều có tem QR riêng. Bạn chỉ cần vào mục **Tra cứu QR**, quét tem trên bao bì hoặc **nhập thẳng mã lô** (ví dụ `DT-XOAI-001`) ngay tại đây để mình kiểm tra nhật ký canh tác, thời gian cách ly PHI và cảnh báo thu hồi giúp bạn.",
                [],
                [
                    "Đặc sản miền Nam đạt GlobalGAP?",
                    "Gợi ý quà biếu dưới 200k",
                    "Phí giao hàng tính thế nào?"
                ],
                "fallback");
        }

        // 3. Pure Shipping & order policy question (no unrelated product dump)
        if (!hasProductIntent && ContainsAny(normalized, "ship", "giao hang", "van chuyen", "freeship", "phi giao", "dat hang"))
        {
            return new AssistantChatResponse(
                "Phí vận chuyển tại AgriTrace tính theo vùng miền:\n- Nội miền: **25.000đ**\n- Liên miền liền kề: **40.000đ**\n- Xuyên Việt: **55.000đ**\n- **Miễn phí vận chuyển** cho đơn từ **500.000đ**.",
                [],
                [
                    "Gợi ý sản phẩm dưới 200k",
                    "Đặc sản miền Bắc có gì ngon?",
                    "Cách kiểm tra tem QR an toàn?"
                ],
                "fallback");
        }

        // 4. History-aware follow-up context recovery when current message is short or referential
        var effectiveNormalized = normalized;
        var currentKeywords = ExtractKeywords(normalized);
        var isFollowUp = currentKeywords.Count == 0
            || ContainsAny(normalized, "re nhat", "dat nhat", "loai nao", "mon nao", "them", "khac", "con hang", "bao nhieu");
        if (isFollowUp && history.Count > 0)
        {
            var prevUserTurns = history
                .Where(h => h.Role == "user")
                .TakeLast(2)
                .Select(h => NormalizeText(h.Content));
            effectiveNormalized = $"{normalized} {string.Join(' ', prevUserTurns)}".Trim();
        }

        // 5. Filter catalog by region, certification, price (exact approx range, ceiling, floor), and synonyms
        IEnumerable<CatalogContextItem> query = catalog;
        var appliedFilters = new List<string>();

        if (ContainsAny(effectiveNormalized, "mien bac", "phia bac"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("bac"));
            appliedFilters.Add("Miền Bắc");
        }
        else if (ContainsAny(effectiveNormalized, "mien trung", "tay nguyen", "phia trung"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("trung"));
            appliedFilters.Add("Miền Trung");
        }
        else if (ContainsAny(effectiveNormalized, "mien nam", "phia nam", "dong bang", "mien tay"))
        {
            query = query.Where(x => NormalizeText(x.Card.RegionName).Contains("nam"));
            appliedFilters.Add("Miền Nam");
        }

        if (effectiveNormalized.Contains("globalgap"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("globalgap")));
            appliedFilters.Add("GlobalGAP");
        }
        else if (effectiveNormalized.Contains("vietgap"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("vietgap")));
            appliedFilters.Add("VietGAP");
        }
        else if (effectiveNormalized.Contains("ocop"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("ocop")));
            appliedFilters.Add("OCOP");
        }
        else if (ContainsAny(effectiveNormalized, "huu co", "organic"))
        {
            query = query.Where(x => x.Card.Certifications.Any(c => NormalizeText(c).Contains("huu co")));
            appliedFilters.Add("Hữu cơ");
        }

        var approxPrice = TryExtractApproxBudget(normalized);
        if (approxPrice.HasValue)
        {
            var low = Math.Round(approxPrice.Value * 0.75m, 0);
            var high = Math.Round(approxPrice.Value * 1.25m, 0);
            query = query.Where(x => x.Card.Price >= low && x.Card.Price <= high);
            appliedFilters.Add($"khoảng {FormatVnd(approxPrice.Value)}");
        }
        else
        {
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
        }

        var filtered = query.ToList();

        // Synonym-expanded keyword scoring (strict: do NOT claim a match when user named a product not in DB)
        var tokens = ExpandWithSynonyms(ExtractKeywords(effectiveNormalized));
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

            filtered = scored;
        }

        if (ContainsAny(normalized, "re nhat", "gia thap", "tiet kiem"))
        {
            filtered = filtered.OrderBy(x => x.Card.Price).ToList();
        }
        else if (ContainsAny(normalized, "dat nhat", "cao cap", "sang"))
        {
            filtered = filtered.OrderByDescending(x => x.Card.Price).ToList();
        }

        if (filtered.Count == 0)
        {
            var fallbackPicks = catalog.OrderBy(x => x.Card.Price).Take(3).Select(x => x.Card).ToList();
            return new AssistantChatResponse(
                "Hiện tại hệ thống AgriTrace OCOP **chưa có sản phẩm khớp hoàn toàn** với tiêu chí bạn nêu. Dưới đây là một vài đặc sản thật đang mở bán sẵn lô hàng để bạn tham khảo thêm:",
                fallbackPicks,
                DefaultSuggestions.Take(3).ToList(),
                "fallback");
        }

        var picks = filtered.Take(MaxProductCards).Select(x => x.Card).ToList();
        var filterSummary = appliedFilters.Count > 0
            ? $" theo tiêu chí ({string.Join(", ", appliedFilters)})"
            : string.Empty;

        string replyText;
        if (picks.Count == 1)
        {
            var matched = filtered[0];
            var primaryBatch = matched.ActiveBatches.FirstOrDefault();
            var batchInfo = primaryBatch is not null
                ? $" (mã lô `{primaryBatch.BatchCode}`, HSD đến **{primaryBatch.ExpiryDate:dd/MM/yyyy}**)"
                : string.Empty;
            replyText = $"Mình tìm thấy **{picks[0].Name}** từ **{picks[0].CooperativeName}** ({matched.CooperativeAddress}) — giá **{FormatVnd(picks[0].Price)}/{picks[0].Unit}**, hiện còn **{picks[0].AvailableQuantity:0.##} {picks[0].Unit}**{batchInfo}. Bạn có thể bấm vào thẻ để xem chi tiết hoặc thêm nhanh vào giỏ nhé!";
        }
        else
        {
            replyText = $"Mình tìm thấy **{filtered.Count} đặc sản** đang mở bán{filterSummary}. Dưới đây là {picks.Count} lựa chọn nổi bật bạn có thể xem chi tiết hoặc thêm nhanh vào giỏ:";
        }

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

    private static decimal? TryExtractApproxBudget(string normalized)
    {
        var match = ApproxPriceRegex().Match(normalized);
        return ParseBudgetMatch(match);
    }

    private static decimal? TryExtractBudget(string normalized, bool isMin)
    {
        var regex = isMin ? MinPriceRegex() : MaxPriceRegex();
        return ParseBudgetMatch(regex.Match(normalized));
    }

    private static decimal? ParseBudgetMatch(Match match)
    {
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
        "mien", "bac", "trung", "nam", "tay", "nguyen", "vietgap", "globalgap", "ocop", "huu",
        "qua", "bieu", "tang", "xin", "chao", "agri", "magri", "hello", "hi", "re",
        "bao", "nhieu", "con", "hang", "them", "khac", "chuan", "chung", "nhan", "sao",
        "nhu", "the", "nay", "kia", "sach", "an", "toan", "den", "tuoi", "dang", "mo"
    ];

    private static List<string> ExtractKeywords(string normalized)
    {
        return TokenSplitRegex()
            .Split(normalized)
            .Where(t => t.Length >= 2 && !char.IsDigit(t[0]) && !StopWords.Contains(t))
            .Distinct()
            .Take(6)
            .ToList();
    }

    private static List<string> ExpandWithSynonyms(List<string> keywords)
    {
        if (keywords.Count == 0) return keywords;

        var expanded = new HashSet<string>(keywords, StringComparer.Ordinal);
        foreach (var kw in keywords)
        {
            if (SynonymGroups.TryGetValue(kw, out var synonyms))
            {
                foreach (var syn in synonyms)
                {
                    expanded.Add(syn);
                }
            }
        }
        return [.. expanded];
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

    [GeneratedRegex(@"(?:tam|khoang)\s*(?<num>\d+(?:[.,]\d+)?)\s*(?<unit>k|nghin|ngan|tr|trieu|d|vnd)?", RegexOptions.IgnoreCase)]
    private static partial Regex ApproxPriceRegex();

    [GeneratedRegex(@"(?:duoi|nho hon|toi da|<=|<)\s*(?<num>\d+(?:[.,]\d+)?)\s*(?<unit>k|nghin|ngan|tr|trieu|d|vnd)?", RegexOptions.IgnoreCase)]
    private static partial Regex MaxPriceRegex();

    [GeneratedRegex(@"(?:tren|tu|lon hon|>=|>)\s*(?<num>\d+(?:[.,]\d+)?)\s*(?<unit>k|nghin|ngan|tr|trieu|d|vnd)?", RegexOptions.IgnoreCase)]
    private static partial Regex MinPriceRegex();

    [GeneratedRegex(@"\b[A-Z]{2,4}-[A-Z0-9]{2,8}-[A-Z0-9]{2,6}\b", RegexOptions.IgnoreCase)]
    private static partial Regex BatchCodeRegex();

    [GeneratedRegex(@"""reply""\s*:\s*""", RegexOptions.IgnoreCase)]
    private static partial Regex ReplyKeyRegex();

    [GeneratedRegex(@"[\u0000-\u001F\u007F]+")]
    private static partial Regex ControlCharsRegex();

    [GeneratedRegex(@"^(?:xin chao|chao ban|chao magri|chao agri|hello|hi|hey)\b", RegexOptions.IgnoreCase)]
    private static partial Regex GreetingRegex();

    [GeneratedRegex(@"[^a-z0-9]+")]
    private static partial Regex TokenSplitRegex();
}
