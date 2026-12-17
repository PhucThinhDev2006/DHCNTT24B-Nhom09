using System.Security.Claims;
using AgriTrace.Application.Cooperatives;
using AgriTrace.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/cooperatives")]
[Authorize]
public sealed class CooperativesController(ICooperativeService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // --- Luồng Hợp tác xã (Cooperative) ---
    [HttpPost]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<CooperativeDto>> Register(CreateCooperativeRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.RegisterAsync(CurrentUserId, req, ct));

    [HttpGet("me")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<IReadOnlyList<CooperativeDto>>> GetMine(CancellationToken ct) =>
        Ok(await service.GetMineAsync(CurrentUserId, ct));

    [HttpGet("me/certifications")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<IReadOnlyList<CooperativeCertificationDto>>> GetMyCertifications(CancellationToken ct) =>
        Ok(await service.GetMyCertificationsAsync(CurrentUserId, ct));

    [HttpPut("{id:guid}")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<CooperativeDto>> Update(Guid id, UpdateCooperativeRequest req, CancellationToken ct) =>
        Ok(await service.UpdateAsync(CurrentUserId, id, req, ct));

    [HttpPost("{id:guid}/certifications")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<CooperativeCertificationDto>> SubmitCertification(
        Guid id, SubmitCertificationRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.SubmitCertificationAsync(CurrentUserId, id, req, ct));

    // --- Luồng Thẩm định (Staff / Admin có claim cert.verify) ---
    [HttpGet("pending")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<IReadOnlyList<CooperativeDto>>> GetPendingCooperatives(CancellationToken ct) =>
        Ok(await service.GetPendingCooperativesAsync(ct));

    [HttpPost("{id:guid}/review")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<CooperativeDto>> ReviewCooperative(Guid id, ReviewDecisionRequest req, CancellationToken ct) =>
        Ok(await service.ReviewCooperativeAsync(CurrentUserId, id, req, ct));

    [HttpGet("certifications/pending")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<IReadOnlyList<CooperativeCertificationDto>>> GetPendingCertifications(CancellationToken ct) =>
        Ok(await service.GetPendingCertificationsAsync(ct));

    [HttpPost("certifications/{certId:guid}/review")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<CooperativeCertificationDto>> ReviewCertification(
        Guid certId, ReviewDecisionRequest req, CancellationToken ct) =>
        Ok(await service.ReviewCertificationAsync(CurrentUserId, certId, req, ct));
}