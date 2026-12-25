namespace AgriTrace.Application.Assistant;

public sealed class GeminiOptions
{
    public const string SectionName = "Gemini";

    public string ApiKey { get; set; } = string.Empty;
    public string Model { get; set; } = "gemini-3.5-flash-lite";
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
    string? PrimaryImageUrl);

public sealed record AssistantChatResponse(
    string Reply,
    IReadOnlyList<AssistantProductCardDto> Products,
    IReadOnlyList<string> SuggestedQuestions,
    string Mode);

public interface IProductAssistantService
{
    Task<AssistantChatResponse> ChatAsync(AssistantChatRequest request, CancellationToken ct = default);
}
