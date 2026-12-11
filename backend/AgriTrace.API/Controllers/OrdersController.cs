using System.Security.Claims;
using AgriTrace.Application.Commerce;
using AgriTrace.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public sealed class OrdersController(IOrderService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string CurrentRole => User.FindFirstValue(ClaimTypes.Role) ?? Roles.Customer;

    [HttpPost]
    [Authorize(Roles = Roles.Customer)]
    [EnableRateLimiting("order")]
    public async Task<ActionResult<OrderDto>> PlaceOrder(
        [FromHeader(Name = "Idempotency-Key")] string idempotencyKey,
        PlaceOrderRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.PlaceOrderAsync(CurrentUserId, idempotencyKey, req, ct));

    [HttpGet("mine")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<IReadOnlyList<OrderDto>>> GetMine(CancellationToken ct) =>
        Ok(await service.GetCustomerOrdersAsync(CurrentUserId, ct));

    [HttpGet("cooperative")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<IReadOnlyList<OrderDto>>> GetCooperativeOrders(CancellationToken ct) =>
        Ok(await service.GetCooperativeOrdersAsync(CurrentUserId, ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OrderDto>> GetById(Guid id, CancellationToken ct) =>
        Ok(await service.GetByIdAsync(CurrentUserId, CurrentRole, id, ct));

    [HttpPost("{id:guid}/cancel")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<OrderDto>> Cancel(Guid id, CancelOrderRequest req, CancellationToken ct) =>
        Ok(await service.CancelOrderAsync(CurrentUserId, id, req, ct));

    [HttpPost("{id:guid}/advance")]
    [Authorize(Roles = Roles.Cooperative)]
    public async Task<ActionResult<OrderDto>> Advance(Guid id, AdvanceOrderRequest req, CancellationToken ct) =>
        Ok(await service.AdvanceStatusAsync(CurrentUserId, id, req, ct));
    
        [HttpPost("/api/reviews")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<ReviewDto>> CreateReview(CreateReviewRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.CreateReviewAsync(CurrentUserId, req, ct));

    [HttpGet("/api/products/{productId:guid}/reviews")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<ReviewDto>>> GetProductReviews(Guid productId, CancellationToken ct) =>
        Ok(await service.GetProductReviewsAsync(productId, ct));
}