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
}