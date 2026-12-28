namespace AgriTrace.Application.Assistant;

public sealed class GeminiOptions
{
    public const string SectionName = "Gemini";

    public string ApiKey { get; set; } = string.Empty;
    public string Model { get; set; } = "gemini-2.5-flash-lite";
    public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta";
    public int TimeoutSeconds { get; set; } = 15;
}

public sealed record AssistantHistoryMessage(
    string Role,
    string Content);

public sealed record AssistantChatRequest(
    string Message,
    Guid? CurrentProductId = null,
    IReadOnlyList<AssistantHistoryMessage>? History = null);

public sealed record AssistantProductCardDto(
    Guid ProductId,
    string Name,
    string Category,
    string Unit,
    decimal Price,
    decimal AvailableQuantity,
    string CooperativeName,
    string ProvinceName,
    string RegionName,
    IReadOnlyList<string> Certifications,
    double AverageRating,
    int ReviewCount,
    string? PrimaryImageUrl,
    Guid? DefaultBatchId = null,
    string? DefaultBatchCode = null,
    int RegionId = 1);

public sealed record AssistantFarmingLogSummaryDto(
    int SequenceNo,
    string ActivityType,
    string Description,
    string? MaterialName,
    int QuarantineDays,
    DateTimeOffset OccurredAt,
    bool IsLocked);

public sealed record AssistantBatchLookupDto(
    Guid BatchId,
    string BatchCode,
    Guid ProductId,
    string ProductName,
    string CooperativeName,
    string ProvinceName,
    string Status,
    bool IsRecalled,
    string? RecallReason,
    bool IsExpired,
    DateOnly? ExpiryDate,
    DateTimeOffset? SafeHarvestDate,
    decimal AvailableQuantity,
    decimal UnitPrice,
    string Unit,
    int FarmingLogCount,
    string? CooperativeAddress = null,
    DateOnly? PlantingDate = null,
    DateTimeOffset? HarvestedAt = null,
    IReadOnlyList<AssistantFarmingLogSummaryDto>? RecentLogs = null);

public sealed record AssistantChatResponse(
    string Reply,
    IReadOnlyList<AssistantProductCardDto> Products,
    IReadOnlyList<string> SuggestedQuestions,
    string Mode,
    AssistantBatchLookupDto? BatchInfo = null);

public sealed record AssistantStreamChunk(
    string EventType,
    string? DeltaText = null,
    AssistantChatResponse? FinalResponse = null);

public interface IProductAssistantService
{
    Task<AssistantChatResponse> ChatAsync(AssistantChatRequest request, CancellationToken ct = default);
    IAsyncEnumerable<AssistantStreamChunk> StreamChatAsync(AssistantChatRequest request, CancellationToken ct = default);
}
