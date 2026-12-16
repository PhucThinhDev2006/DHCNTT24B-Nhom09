using System.Security.Claims;
using AgriTrace.Application.Admin;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Policy = "AdminOnly")]
public sealed class AdminController(IAdminService service) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // --- 1. Thống kê Doanh thu 3 miền (Dapper + SQL) & Đối soát HTX ---
    [HttpGet("revenue")]
    public async Task<ActionResult<AdminRevenueReportDto>> GetRevenue(
        [FromQuery] string? period, CancellationToken ct) =>
        Ok(await service.GetRevenueReportAsync(period, ct));

    [HttpPost("settlements/confirm")]
    public async Task<IActionResult> ConfirmSettlement(
        ConfirmSettlementRequest req, CancellationToken ct)
    {
        await service.ConfirmSettlementAsync(CurrentUserId, req, ct);
        return NoContent();
    }

    // --- 2. Quản lý Tài khoản & Phân quyền ---
    [HttpGet("users")]
    public async Task<ActionResult<IReadOnlyList<AdminUserDto>>> GetUsers(CancellationToken ct) =>
        Ok(await service.GetUsersAsync(ct));

    [HttpPost("users/staff")]
    public async Task<ActionResult<AdminUserDto>> CreateStaff(
        CreateStaffUserRequest req, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await service.CreateStaffUserAsync(CurrentUserId, req, ct));

    [HttpPatch("users/{id:guid}/status")]
    public async Task<ActionResult<AdminUserDto>> UpdateUserStatus(
        Guid id, UpdateUserStatusRequest req, CancellationToken ct) =>
        Ok(await service.SetUserActiveAsync(CurrentUserId, id, req, ct));

    [HttpPatch("users/{id:guid}/role")]
    public async Task<ActionResult<AdminUserDto>> UpdateUserRole(
        Guid id, UpdateUserRoleRequest req, CancellationToken ct) =>
        Ok(await service.SetUserRoleAsync(CurrentUserId, id, req, ct));

    // --- 3. Nhật ký Kiểm toán (Audit Logs) ---
    [HttpGet("audit-logs")]
    public async Task<ActionResult<IReadOnlyList<AdminAuditLogDto>>> GetAuditLogs(CancellationToken ct) =>
        Ok(await service.GetAuditLogsAsync(ct));
}
