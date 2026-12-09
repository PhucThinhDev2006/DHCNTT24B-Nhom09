using System.Security.Claims;
using AgriTrace.Application.Traceability;
using AgriTrace.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Authorize(Roles = Roles.Cooperative)]
public sealed class TraceabilityController(ITraceabilityService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("api/products")]
    public async Task<ActionResult<ProductDto>> CreateProduct(CreateProductRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.CreateProductAsync(CurrentUserId, req, ct));

    [HttpPut("api/products/{id:guid}")]
    public async Task<ActionResult<ProductDto>> UpdateProduct(Guid id, UpdateProductRequest req, CancellationToken ct) =>
        Ok(await service.UpdateProductAsync(CurrentUserId, id, req, ct));

    [HttpGet("api/products/mine")]
    public async Task<ActionResult<IReadOnlyList<ProductDto>>> GetMyProducts(CancellationToken ct) =>
        Ok(await service.GetMyProductsAsync(CurrentUserId, ct));

    [HttpPost("api/batches")]
    public async Task<ActionResult<HarvestBatchDto>> CreateBatch(CreateBatchRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.CreateBatchAsync(CurrentUserId, req, ct));

    [HttpGet("api/batches/mine")]
    public async Task<ActionResult<IReadOnlyList<HarvestBatchDto>>> GetMyBatches(CancellationToken ct) =>
        Ok(await service.GetMyBatchesAsync(CurrentUserId, ct));
    
    [HttpPost("api/batches/{batchId:guid}/logs")]
    public async Task<ActionResult<FarmingLogDto>> AddLog(Guid batchId, CreateFarmingLogRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.AddLogAsync(CurrentUserId, batchId, req, ct));

    [HttpPut("api/batches/{batchId:guid}/logs/{logId:guid}")]
    public async Task<ActionResult<FarmingLogDto>> UpdateLog(Guid batchId, Guid logId, UpdateFarmingLogRequest req, CancellationToken ct) =>
        Ok(await service.UpdateLogAsync(CurrentUserId, batchId, logId, req, ct));

    [HttpPost("api/batches/{batchId:guid}/logs/lock")]
    public async Task<ActionResult<IReadOnlyList<FarmingLogDto>>> LockLogs(Guid batchId, CancellationToken ct) =>
        Ok(await service.LockLogsAsync(CurrentUserId, batchId, ct));

    [HttpGet("api/batches/{batchId:guid}/logs")]
    public async Task<ActionResult<IReadOnlyList<FarmingLogDto>>> GetBatchLogs(Guid batchId, CancellationToken ct) =>
        Ok(await service.GetBatchLogsAsync(CurrentUserId, batchId, ct));

    [HttpPost("api/batches/{batchId:guid}/harvest")]
    [Authorize(Policy = "CanIssueQr")]
    public async Task<ActionResult<HarvestResultDto>> Harvest(Guid batchId, HarvestBatchRequest req, CancellationToken ct) =>
        Ok(await service.HarvestBatchAsync(CurrentUserId, batchId, req, ct));

        [HttpGet("api/trace/{*token}")]
    [AllowAnonymous]
    public async Task<ActionResult<PublicTraceDto>> TracePublic(string token, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        var ua = Request.Headers.UserAgent.ToString();
        return Ok(await service.TraceByTokenAsync(token, ip, ua, ct));
    }
}