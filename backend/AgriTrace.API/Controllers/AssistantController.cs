using AgriTrace.Application.Assistant;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/assistant")]
[AllowAnonymous]
public sealed class AssistantController(IProductAssistantService assistantService) : ControllerBase
{
    [HttpPost("chat")]
    public async Task<ActionResult<AssistantChatResponse>> Chat(
        [FromBody] AssistantChatRequest request,
        CancellationToken ct)
    {
        var response = await assistantService.ChatAsync(request, ct);
        return Ok(response);
    }
}
