using System.Text.Json;
using AgriTrace.Application.Assistant;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/assistant")]
[AllowAnonymous]
public sealed class AssistantController(IProductAssistantService assistantService) : ControllerBase
{
    private static readonly JsonSerializerOptions SseJsonOptions = new(JsonSerializerDefaults.Web);

    [HttpPost("chat")]
    public async Task<ActionResult<AssistantChatResponse>> Chat(
        [FromBody] AssistantChatRequest request,
        CancellationToken ct)
    {
        var response = await assistantService.ChatAsync(request, ct);
        return Ok(response);
    }

    [HttpPost("chat/stream")]
    public async Task StreamChat(
        [FromBody] AssistantChatRequest request,
        CancellationToken ct)
    {
        Response.StatusCode = StatusCodes.Status200OK;
        Response.ContentType = "text/event-stream; charset=utf-8";
        Response.Headers.CacheControl = "no-cache";
        Response.Headers.Connection = "keep-alive";
        Response.Headers["X-Accel-Buffering"] = "no";

        await foreach (var chunk in assistantService.StreamChatAsync(request, ct))
        {
            var payload = JsonSerializer.Serialize(chunk, SseJsonOptions);
            await Response.WriteAsync($"data: {payload}\n\n", ct);
            await Response.Body.FlushAsync(ct);
        }
    }
}
