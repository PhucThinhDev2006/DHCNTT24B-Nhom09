using System.Security.Claims;
using AgriTrace.Application.Cooperatives;
using AgriTrace.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/cooperatives")]
[Authorize(Roles = Roles.Cooperative)]
public sealed class CooperativesController(ICooperativeService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    
    [HttpPost]
    public async Task<ActionResult<CooperativeDto>> Register(CreateCooperativeRequest req, CancellationToken ct)
    {
        var res = await service.RegisterAsync(CurrentUserId, req, ct);
        return StatusCode(StatusCodes.Status201Created, res);
    }

    [HttpGet("me")]
    public async Task<ActionResult<IReadOnlyList<CooperativeDto>>> GetMine(CancellationToken ct) =>
        Ok(await service.GetMineAsync(CurrentUserId, ct));

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CooperativeDto>> Update(Guid id, UpdateCooperativeRequest req, CancellationToken ct) =>
        Ok(await service.UpdateAsync(CurrentUserId, id, req, ct));

    [HttpPost("{id:guid}/certifications")]
    public async Task<ActionResult<CooperativeCertificationDto>> SubmitCertification(
        Guid id, SubmitCertificationRequest req, CancellationToken ct)
    {
        var res = await service.SubmitCertificationAsync(CurrentUserId, id, req, ct);
        return StatusCode(StatusCodes.Status201Created, res);
    }
}