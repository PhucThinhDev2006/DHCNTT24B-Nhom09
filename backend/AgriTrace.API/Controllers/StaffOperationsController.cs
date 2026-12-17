using System.Security.Claims;
using AgriTrace.Application.Operations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Authorize]
public sealed class StaffOperationsController(IStaffOperationsService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // --- 1. Thẩm định HTX & Chứng nhận (Enriched Queue) ---
    [HttpGet("api/staff/cooperatives")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<IReadOnlyList<StaffCooperativeItemDto>>> GetCooperatives(CancellationToken ct) =>
        Ok(await service.GetCooperativesForReviewAsync(ct));

    [HttpGet("api/staff/certifications")]
    [Authorize(Policy = "CanVerifyCert")]
    public async Task<ActionResult<IReadOnlyList<StaffCertificationItemDto>>> GetCertifications(CancellationToken ct) =>
        Ok(await service.GetCertificationsForReviewAsync(ct));

    // --- 2. Báo cáo vi phạm & Tạm ngưng sản phẩm ---
    [HttpPost("api/reports")]
    public async Task<ActionResult<StaffViolationReportDto>> CreateReport(
        CreateViolationReportRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.CreateViolationReportAsync(CurrentUserId, req, ct));

    [HttpGet("api/staff/reports")]
    [Authorize(Policy = "StaffOrAdmin")]
    public async Task<ActionResult<IReadOnlyList<StaffViolationReportDto>>> GetReports(CancellationToken ct) =>
        Ok(await service.GetViolationReportsAsync(ct));

    [HttpPost("api/staff/reports/{id:guid}/resolve")]
    [Authorize(Policy = "StaffOrAdmin")]
    public async Task<ActionResult<StaffViolationReportDto>> ResolveReport(
        Guid id, HandleViolationReportRequest req, CancellationToken ct) =>
        Ok(await service.ResolveReportAsync(CurrentUserId, id, req, ct));

    [HttpPost("api/staff/reports/{id:guid}/dismiss")]
    [Authorize(Policy = "StaffOrAdmin")]
    public async Task<ActionResult<StaffViolationReportDto>> DismissReport(
        Guid id, HandleViolationReportRequest req, CancellationToken ct) =>
        Ok(await service.DismissReportAsync(CurrentUserId, id, req, ct));

    [HttpPost("api/staff/products/{id:guid}/suspend")]
    [Authorize(Policy = "StaffOrAdmin")]
    public async Task<ActionResult<object>> SuspendProduct(Guid id, CancellationToken ct)
    {
        var isActive = await service.SetProductActiveAsync(CurrentUserId, id, false, ct);
        return Ok(new { productId = id, isActive });
    }

    [HttpPost("api/staff/products/{id:guid}/activate")]
    [Authorize(Policy = "StaffOrAdmin")]
    public async Task<ActionResult<object>> ActivateProduct(Guid id, CancellationToken ct)
    {
        var isActive = await service.SetProductActiveAsync(CurrentUserId, id, true, ct);
        return Ok(new { productId = id, isActive });
    }

    // --- 3. Thu hồi lô khẩn cấp (Batch Recall) ---
    [HttpGet("api/staff/batches")]
    [Authorize(Policy = "CanRecallBatch")]
    public async Task<ActionResult<IReadOnlyList<StaffRecallBatchDto>>> GetBatches(
        [FromQuery] string? search, CancellationToken ct) =>
        Ok(await service.GetRecallableBatchesAsync(search, ct));

    [HttpPost("api/batches/{id:guid}/recall")]
    [Authorize(Policy = "CanRecallBatch")]
    public async Task<ActionResult<StaffRecallBatchDto>> RecallBatch(
        Guid id, RecallBatchRequest req, CancellationToken ct) =>
        Ok(await service.RecallBatchAsync(CurrentUserId, id, req, ct));
}
