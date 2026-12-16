namespace AgriTrace.Application.Admin;

public sealed record AdminRegionRevenueDto(
    string Region,
    decimal Gmv,
    int OrdersCount,
    int SharePercent);

public sealed record AdminRankingRevenueDto(
    string Label,
    string Sublabel,
    decimal Gmv,
    int SharePercent);

public sealed record AdminCoopSettlementDto(
    string Id,
    Guid CooperativeId,
    string CoopName,
    string Province,
    string Region,
    int CompletedOrders,
    decimal Gmv,
    decimal CommissionFee,
    decimal NetPayout,
    string Status);

public sealed record AdminRevenueReportDto(
    string Period,
    string PeriodLabel,
    decimal TotalGmv,
    decimal TotalCommission,
    string CommissionRateLabel,
    int CompletedOrders,
    int ActiveCoopsCount,
    IReadOnlyList<AdminRegionRevenueDto> Regions,
    IReadOnlyList<AdminRankingRevenueDto> TopProvinces,
    IReadOnlyList<AdminRankingRevenueDto> TopCoops,
    IReadOnlyList<AdminRankingRevenueDto> ByCertification,
    IReadOnlyList<AdminCoopSettlementDto> Settlements);

public sealed record ConfirmSettlementRequest(
    string Period,
    Guid CooperativeId);

public sealed record AdminUserDto(
    Guid Id,
    string FullName,
    string Email,
    string Phone,
    string Role,
    string OrganizationLabel,
    bool IsActive,
    DateTimeOffset JoinedAt);

public sealed record CreateStaffUserRequest(
    string FullName,
    string Email,
    string? Phone,
    string? Password,
    string? ZoneNote);

public sealed record UpdateUserStatusRequest(
    bool IsActive,
    string? Reason);

public sealed record UpdateUserRoleRequest(
    string Role,
    string? Reason);

public sealed record AdminAuditLogDto(
    Guid Id,
    DateTimeOffset OccurredAt,
    string ActorName,
    string ActorRole,
    string Action,
    string EntityName,
    string EntityId,
    string? OldValuesJson,
    string? NewValuesJson);

public sealed record CommissionConfigDto(
    decimal PremiumRatePercent,
    decimal StandardRatePercent,
    decimal DefaultRatePercent,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy);

public sealed record UpdateCommissionConfigRequest(
    decimal PremiumRatePercent,
    decimal StandardRatePercent,
    decimal DefaultRatePercent,
    string? Note);

public interface IAdminService
{
    Task<AdminRevenueReportDto> GetRevenueReportAsync(string? period, CancellationToken ct = default);
    Task ConfirmSettlementAsync(Guid adminUserId, ConfirmSettlementRequest req, CancellationToken ct = default);
    Task<CommissionConfigDto> GetCommissionConfigAsync(CancellationToken ct = default);
    Task<CommissionConfigDto> UpdateCommissionConfigAsync(Guid adminUserId, UpdateCommissionConfigRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<AdminUserDto>> GetUsersAsync(CancellationToken ct = default);
    Task<AdminUserDto> CreateStaffUserAsync(Guid adminUserId, CreateStaffUserRequest req, CancellationToken ct = default);
    Task<AdminUserDto> SetUserActiveAsync(Guid adminUserId, Guid targetUserId, UpdateUserStatusRequest req, CancellationToken ct = default);
    Task<AdminUserDto> SetUserRoleAsync(Guid adminUserId, Guid targetUserId, UpdateUserRoleRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<AdminAuditLogDto>> GetAuditLogsAsync(CancellationToken ct = default);
}
