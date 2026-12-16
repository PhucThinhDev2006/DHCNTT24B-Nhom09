using System.Data;
using System.Text.Json;
using AgriTrace.Application.Admin;
using AgriTrace.Application.Commerce;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Domain.Interfaces;
using AgriTrace.Infrastructure.Persistence;
using Dapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Infrastructure.Services;

public sealed class AdminService(
    AgriTraceDbContext db,
    UserManager<AppUser> userManager,
    IUnitOfWork uow,
    ICommissionStrategy commissionStrategy,
    TimeProvider clock) : IAdminService
{
    private static readonly string[] CanonicalRegions = ["Miền Nam", "Miền Bắc", "Miền Trung"];

    private sealed class CoopRevenueRow
    {
        public object CooperativeId { get; init; } = Guid.Empty;
        public Guid CoopGuid => CooperativeId is Guid g ? g : Guid.Parse(CooperativeId.ToString()!);
        public string CoopName { get; init; } = string.Empty;
        public string ProvinceName { get; init; } = string.Empty;
        public string RegionName { get; init; } = string.Empty;
        public long CompletedOrders { get; init; }
        public decimal Gmv { get; init; }
        public decimal CommissionFee { get; init; }
    }

    private sealed class RegionRevenueRow
    {
        public string RegionName { get; init; } = string.Empty;
        public long OrdersCount { get; init; }
        public decimal Gmv { get; init; }
    }

    private sealed class SummaryRow
    {
        public long CompletedOrders { get; init; }
        public decimal TotalGmv { get; init; }
        public decimal TotalCommission { get; init; }
    }

    public async Task<AdminRevenueReportDto> GetRevenueReportAsync(string? period, CancellationToken ct = default)
    {
        var (normalizedPeriod, periodLabel, startUtc, endUtc) = ResolvePeriod(period);
        var conn = db.Database.GetDbConnection();
        if (conn.State != ConnectionState.Open)
        {
            await conn.OpenAsync(ct);
        }

        // PostgreSQL uses timestamptz parameters; SQLite stores DateTimeOffset as ISO strings
        var isPostgres = db.Database.IsNpgsql();
        object sqlParams = isPostgres
            ? new { StartUtc = startUtc, EndUtc = endUtc }
            : new
            {
                StartUtc = startUtc.ToString("yyyy-MM-dd HH:mm:sszzz"),
                EndUtc = endUtc.ToString("yyyy-MM-dd HH:mm:sszzz")
            };

        const string summarySql = """
            SELECT
                COUNT(DISTINCT o."Id") AS CompletedOrders,
                COALESCE(SUM(o."SubtotalAmount"), 0) AS TotalGmv,
                COALESCE(SUM(o."PlatformCommissionAmount"), 0) AS TotalCommission
            FROM orders o
            WHERE o."Status" = 'Completed'
              AND COALESCE(o."CompletedAt", o."CreatedAt") >= @StartUtc
              AND COALESCE(o."CompletedAt", o."CreatedAt") < @EndUtc
            """;

        const string regionSql = """
            SELECT
                r."Name" AS RegionName,
                COUNT(DISTINCT o."Id") AS OrdersCount,
                COALESCE(SUM(oi."LineTotal"), 0) AS Gmv
            FROM orders o
            INNER JOIN order_items oi ON oi."OrderId" = o."Id"
            INNER JOIN cooperatives c ON c."Id" = oi."CooperativeId"
            INNER JOIN provinces pr ON pr."Id" = c."ProvinceId"
            INNER JOIN regions r ON r."Id" = pr."RegionId"
            WHERE o."Status" = 'Completed'
              AND COALESCE(o."CompletedAt", o."CreatedAt") >= @StartUtc
              AND COALESCE(o."CompletedAt", o."CreatedAt") < @EndUtc
            GROUP BY r."Name"
            """;

        const string coopSql = """
            SELECT
                c."Id" AS CooperativeId,
                c."Name" AS CoopName,
                pr."Name" AS ProvinceName,
                r."Name" AS RegionName,
                COUNT(DISTINCT o."Id") AS CompletedOrders,
                COALESCE(SUM(oi."LineTotal"), 0) AS Gmv,
                COALESCE(SUM(
                    CASE WHEN o."SubtotalAmount" > 0
                        THEN o."PlatformCommissionAmount" * (oi."LineTotal" / o."SubtotalAmount")
                        ELSE 0
                    END
                ), 0) AS CommissionFee
            FROM orders o
            INNER JOIN order_items oi ON oi."OrderId" = o."Id"
            INNER JOIN cooperatives c ON c."Id" = oi."CooperativeId"
            INNER JOIN provinces pr ON pr."Id" = c."ProvinceId"
            INNER JOIN regions r ON r."Id" = pr."RegionId"
            WHERE o."Status" = 'Completed'
              AND COALESCE(o."CompletedAt", o."CreatedAt") >= @StartUtc
              AND COALESCE(o."CompletedAt", o."CreatedAt") < @EndUtc
            GROUP BY c."Id", c."Name", pr."Name", r."Name"
            ORDER BY Gmv DESC
            """;

        var summary = await conn.QuerySingleOrDefaultAsync<SummaryRow>(
            new CommandDefinition(summarySql, sqlParams, cancellationToken: ct)) ?? new SummaryRow();

        var regionRows = (await conn.QueryAsync<RegionRevenueRow>(
            new CommandDefinition(regionSql, sqlParams, cancellationToken: ct))).ToList();

        var coopRows = (await conn.QueryAsync<CoopRevenueRow>(
            new CommandDefinition(coopSql, sqlParams, cancellationToken: ct))).ToList();

        var totalGmv = Math.Round(summary.TotalGmv, 0, MidpointRounding.AwayFromZero);
        var totalCommission = Math.Round(summary.TotalCommission, 0, MidpointRounding.AwayFromZero);

        var commissionRateLabel = totalGmv > 0
            ? $"{Math.Round((totalCommission / totalGmv) * 100m, 1):0.0}% thực thu"
            : "5% – 8% theo chứng nhận";

        // 1. 3 Regions breakdown (always include all 3 regions, sum shares to 100% when GMV > 0)
        var regionLookup = regionRows.ToDictionary(r => r.RegionName, StringComparer.OrdinalIgnoreCase);
        var rawRegionItems = CanonicalRegions.Select(name =>
        {
            regionLookup.TryGetValue(name, out var row);
            var gmv = Math.Round(row?.Gmv ?? 0m, 0, MidpointRounding.AwayFromZero);
            var ordersCount = (int)(row?.OrdersCount ?? 0);
            var share = totalGmv > 0 ? (int)Math.Round((gmv / totalGmv) * 100m, MidpointRounding.AwayFromZero) : 0;
            return (Region: name, Gmv: gmv, OrdersCount: ordersCount, Share: share);
        }).OrderByDescending(x => x.Gmv).ToList();

        if (totalGmv > 0)
        {
            var diff = 100 - rawRegionItems.Sum(x => x.Share);
            if (diff != 0)
            {
                var first = rawRegionItems[0];
                rawRegionItems[0] = (first.Region, first.Gmv, first.OrdersCount, Math.Max(0, first.Share + diff));
            }
        }

        var regions = rawRegionItems
            .Select(x => new AdminRegionRevenueDto(x.Region, x.Gmv, x.OrdersCount, x.Share))
            .ToList();

        // 2. Load primary approved certifications per cooperative
        var coopIds = coopRows.Select(c => c.CoopGuid).Distinct().ToList();
        var certMap = await LoadPrimaryCertificationsAsync(coopIds, ct);

        // 3. Top Provinces (Top 5)
        var topProvinces = coopRows
            .GroupBy(c => new { c.ProvinceName, c.RegionName })
            .Select(g =>
            {
                var gmv = Math.Round(g.Sum(x => x.Gmv), 0, MidpointRounding.AwayFromZero);
                var share = totalGmv > 0 ? (int)Math.Round((gmv / totalGmv) * 100m, MidpointRounding.AwayFromZero) : 0;
                return new AdminRankingRevenueDto(
                    g.Key.ProvinceName,
                    $"{g.Key.RegionName} · {g.Count()} HTX",
                    gmv,
                    share);
            })
            .OrderByDescending(x => x.Gmv)
            .Take(5)
            .ToList();

        // 4. Top Cooperatives (Top 5)
        var topCoops = coopRows
            .Take(5)
            .Select(c =>
            {
                var gmv = Math.Round(c.Gmv, 0, MidpointRounding.AwayFromZero);
                var share = totalGmv > 0 ? (int)Math.Round((gmv / totalGmv) * 100m, MidpointRounding.AwayFromZero) : 0;
                var certLabel = certMap.TryGetValue(c.CoopGuid, out var cert) ? cert.CertName : "Tiêu chuẩn nội địa";
                return new AdminRankingRevenueDto(
                    c.CoopName,
                    $"{c.ProvinceName} · {certLabel}",
                    gmv,
                    share);
            })
            .ToList();

        // 5. Revenue by Certification Type
        var byCertification = coopRows
            .GroupBy(c =>
            {
                if (certMap.TryGetValue(c.CoopGuid, out var cert))
                    return (cert.CertName, cert.CommissionNote);
                return ("Chứng nhận Tiêu chuẩn", "Phí nền tảng 8%");
            })
            .Select(g =>
            {
                var gmv = Math.Round(g.Sum(x => x.Gmv), 0, MidpointRounding.AwayFromZero);
                var share = totalGmv > 0 ? (int)Math.Round((gmv / totalGmv) * 100m, MidpointRounding.AwayFromZero) : 0;
                return new AdminRankingRevenueDto(
                    g.Key.Item1,
                    g.Key.Item2,
                    gmv,
                    share);
            })
            .OrderByDescending(x => x.Gmv)
            .ToList();

        // 6. Cooperative Settlement Ledger (persisted via AuditLog CONFIRM_COOP_SETTLEMENT)
        var settledPrefix = $"{normalizedPeriod}:";
        var settledEntityIds = await db.AuditLogs.AsNoTracking()
            .Where(a => a.Action == "CONFIRM_COOP_SETTLEMENT" && a.EntityId.StartsWith(settledPrefix))
            .Select(a => a.EntityId)
            .ToListAsync(ct);
        var settledSet = settledEntityIds.ToHashSet(StringComparer.OrdinalIgnoreCase);

        var settlements = coopRows.Select(c =>
        {
            var gmv = Math.Round(c.Gmv, 0, MidpointRounding.AwayFromZero);
            var commission = Math.Round(c.CommissionFee, 0, MidpointRounding.AwayFromZero);
            var netPayout = Math.Max(0m, gmv - commission);
            var settlementKey = $"{normalizedPeriod}:{c.CoopGuid:D}";
            var status = settledSet.Contains(settlementKey) ? "Settled" : "PendingSettlement";

            return new AdminCoopSettlementDto(
                settlementKey,
                c.CoopGuid,
                c.CoopName,
                c.ProvinceName,
                c.RegionName,
                (int)c.CompletedOrders,
                gmv,
                commission,
                netPayout,
                status);
        }).ToList();

        return new AdminRevenueReportDto(
            normalizedPeriod,
            periodLabel,
            totalGmv,
            totalCommission,
            commissionRateLabel,
            (int)summary.CompletedOrders,
            coopRows.Count,
            regions,
            topProvinces,
            topCoops,
            byCertification,
            settlements);
    }

    public async Task ConfirmSettlementAsync(
        Guid adminUserId, ConfirmSettlementRequest req, CancellationToken ct = default)
    {
        var (normalizedPeriod, periodLabel, _, _) = ResolvePeriod(req.Period);
        var coop = await db.Cooperatives.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == req.CooperativeId, ct)
            ?? throw new NotFoundException(nameof(Cooperative), req.CooperativeId);

        var entityId = $"{normalizedPeriod}:{coop.Id:D}";
        var alreadySettled = await db.AuditLogs.AsNoTracking()
            .AnyAsync(a => a.Action == "CONFIRM_COOP_SETTLEMENT" && a.EntityId == entityId, ct);

        if (alreadySettled) return;

        var now = clock.GetUtcNow();
        db.AuditLogs.Add(AuditLog.Create(
            adminUserId,
            "CONFIRM_COOP_SETTLEMENT",
            "CooperativeSettlement",
            entityId,
            JsonSerializer.Serialize(new { Status = "PendingSettlement", Period = periodLabel }),
            JsonSerializer.Serialize(new { Status = "Settled", Period = periodLabel, CooperativeName = coop.Name }),
            now));

        await uow.SaveChangesAsync(ct);
    }

    private sealed record PersistedCommissionPayload(
        decimal PremiumRatePercent,
        decimal StandardRatePercent,
        decimal DefaultRatePercent);

    public async Task<CommissionConfigDto> GetCommissionConfigAsync(CancellationToken ct = default)
    {
        var configLogs = await db.AuditLogs.AsNoTracking()
            .Where(a => a.Action == "UPDATE_COMMISSION_CONFIG" && a.EntityId == "PLATFORM_DEFAULT")
            .ToListAsync(ct);
        var latestLog = configLogs.OrderByDescending(a => a.CreatedAt).FirstOrDefault();

        if (latestLog?.NewValuesJson is not null)
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<PersistedCommissionPayload>(latestLog.NewValuesJson);
                if (parsed is not null)
                {
                    commissionStrategy.UpdateRates(
                        parsed.PremiumRatePercent / 100m,
                        parsed.StandardRatePercent / 100m,
                        parsed.DefaultRatePercent / 100m);

                    var actor = await db.Users.AsNoTracking()
                        .FirstOrDefaultAsync(u => u.Id == latestLog.ActorUserId, ct);

                    return new CommissionConfigDto(
                        parsed.PremiumRatePercent,
                        parsed.StandardRatePercent,
                        parsed.DefaultRatePercent,
                        latestLog.CreatedAt,
                        actor?.DisplayName ?? actor?.Email ?? "Quản trị viên");
                }
            }
            catch
            {
                // Fallback to current in-memory strategy defaults
            }
        }

        var current = commissionStrategy.GetCurrentRates();
        return new CommissionConfigDto(
            Math.Round(current.PremiumRate * 100m, 2),
            Math.Round(current.StandardRate * 100m, 2),
            Math.Round(current.DefaultRate * 100m, 2),
            null,
            null);
    }

    public async Task<CommissionConfigDto> UpdateCommissionConfigAsync(
        Guid adminUserId, UpdateCommissionConfigRequest req, CancellationToken ct = default)
    {
        if (req.PremiumRatePercent is < 1m or > 30m ||
            req.StandardRatePercent is < 1m or > 30m ||
            req.DefaultRatePercent is < 1m or > 30m)
        {
            throw new BusinessRuleException(
                "Tỷ lệ hoa hồng nền tảng phải nằm trong khoảng 1% – 30%.",
                "INVALID_COMMISSION_RANGE");
        }

        if (req.PremiumRatePercent > req.StandardRatePercent ||
            req.StandardRatePercent > req.DefaultRatePercent)
        {
            throw new BusinessRuleException(
                "Tỷ lệ hoa hồng ưu đãi (GlobalGAP/OCOP 5) phải nhỏ hơn hoặc bằng hạng Chuẩn và Mặc định.",
                "INVALID_COMMISSION_ORDER");
        }

        var oldRates = commissionStrategy.GetCurrentRates();
        var oldPremium = Math.Round(oldRates.PremiumRate * 100m, 2);
        var oldStandard = Math.Round(oldRates.StandardRate * 100m, 2);
        var oldDefault = Math.Round(oldRates.DefaultRate * 100m, 2);

        var newPremium = Math.Round(req.PremiumRatePercent, 2);
        var newStandard = Math.Round(req.StandardRatePercent, 2);
        var newDefault = Math.Round(req.DefaultRatePercent, 2);

        commissionStrategy.UpdateRates(newPremium / 100m, newStandard / 100m, newDefault / 100m);

        var now = clock.GetUtcNow();
        var note = string.IsNullOrWhiteSpace(req.Note)
            ? $"Cập nhật biểu phí hoa hồng nền tảng: {newPremium}% / {newStandard}% / {newDefault}%."
            : req.Note.Trim();

        db.AuditLogs.Add(AuditLog.Create(
            adminUserId,
            "UPDATE_COMMISSION_CONFIG",
            "CommissionConfig",
            "PLATFORM_DEFAULT",
            JsonSerializer.Serialize(new
            {
                PremiumRatePercent = oldPremium,
                StandardRatePercent = oldStandard,
                DefaultRatePercent = oldDefault,
                Summary = $"{oldPremium}% / {oldStandard}% / {oldDefault}%"
            }),
            JsonSerializer.Serialize(new
            {
                PremiumRatePercent = newPremium,
                StandardRatePercent = newStandard,
                DefaultRatePercent = newDefault,
                Summary = $"{newPremium}% / {newStandard}% / {newDefault}%",
                Note = note
            }),
            now));

        await uow.SaveChangesAsync(ct);

        var actor = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == adminUserId, ct);
        return new CommissionConfigDto(
            newPremium,
            newStandard,
            newDefault,
            now,
            actor?.DisplayName ?? actor?.Email ?? "Quản trị viên");
    }

    public async Task<IReadOnlyList<AdminUserDto>> GetUsersAsync(CancellationToken ct = default)
    {
        var users = (await db.Users.AsNoTracking().ToListAsync(ct))
            .OrderByDescending(u => u.CreatedAt)
            .ToList();

        var roleEntries = await (
            from ur in db.UserRoles.AsNoTracking()
            join r in db.Roles.AsNoTracking() on ur.RoleId equals r.Id
            select new { ur.UserId, RoleName = r.Name ?? "Customer" }
        ).ToListAsync(ct);

        var roleByUser = roleEntries
            .GroupBy(x => x.UserId)
            .ToDictionary(g => g.Key, g => ResolvePrimaryRole(g.Select(i => i.RoleName)));

        var coopNamesByOwner = await db.Cooperatives.AsNoTracking()
            .GroupBy(c => c.OwnerUserId)
            .Select(g => new
            {
                OwnerId = g.Key,
                Count = g.Count(),
                FirstName = g.OrderBy(c => c.Name).Select(c => c.Name).FirstOrDefault()
            })
            .ToDictionaryAsync(x => x.OwnerId, ct);

        var regionNames = await db.Regions.AsNoTracking()
            .ToDictionaryAsync(r => r.Id, r => r.Name, ct);

        return users.Select(u =>
        {
            var role = roleByUser.TryGetValue(u.Id, out var r) ? r : "Customer";
            var orgLabel = role switch
            {
                "Admin" => "Ban Quản trị AgriTrace",
                "Staff" => u.RegionId.HasValue && regionNames.TryGetValue(u.RegionId.Value, out var rn)
                    ? $"Kiểm định viên · {rn}"
                    : "Nhân viên Kiểm định toàn quốc",
                "Cooperative" => coopNamesByOwner.TryGetValue(u.Id, out var info) && info.FirstName is not null
                    ? (info.Count > 1 ? $"{info.FirstName} (+{info.Count - 1} HTX)" : info.FirstName)
                    : "Hợp tác xã đối tác",
                _ => "Khách hàng"
            };

            return new AdminUserDto(
                u.Id,
                string.IsNullOrWhiteSpace(u.DisplayName) ? (u.Email ?? "Người dùng") : u.DisplayName,
                u.Email ?? string.Empty,
                string.IsNullOrWhiteSpace(u.PhoneNumber) ? "Chưa cập nhật" : u.PhoneNumber,
                role,
                orgLabel,
                u.IsActive,
                u.CreatedAt);
        }).ToList();
    }

    public async Task<AdminUserDto> CreateStaffUserAsync(
        Guid adminUserId, CreateStaffUserRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.FullName) || string.IsNullOrWhiteSpace(req.Email))
        {
            throw new BusinessRuleException("Vui lòng nhập đầy đủ Họ tên và Email cho tài khoản Staff.", "INVALID_STAFF_INPUT");
        }

        var email = req.Email.Trim().ToLowerInvariant();
        if (await userManager.FindByEmailAsync(email) is not null)
        {
            throw new ConflictException($"Email '{email}' đã tồn tại trong hệ thống.", "EMAIL_EXISTS");
        }

        var now = clock.GetUtcNow();
        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            DisplayName = req.FullName.Trim(),
            PhoneNumber = string.IsNullOrWhiteSpace(req.Phone) ? null : req.Phone.Trim(),
            IsActive = true,
            CreatedAt = now
        };

        var password = string.IsNullOrWhiteSpace(req.Password) ? "Staff@123456" : req.Password.Trim();
        var createRes = await userManager.CreateAsync(user, password);
        if (!createRes.Succeeded)
        {
            var reason = string.Join("; ", createRes.Errors.Select(e => e.Description));
            throw new BusinessRuleException(reason, "CREATE_STAFF_FAILED");
        }

        await userManager.AddToRoleAsync(user, "Staff");

        db.AuditLogs.Add(AuditLog.Create(
            adminUserId,
            "UPDATE_USER_ROLE",
            nameof(AppUser),
            user.Id.ToString(),
            JsonSerializer.Serialize(new { Role = "None" }),
            JsonSerializer.Serialize(new
            {
                Role = "Staff",
                Email = email,
                DisplayName = user.DisplayName,
                Note = string.IsNullOrWhiteSpace(req.ZoneNote) ? "Tạo tài khoản Nhân viên Kiểm định mới" : req.ZoneNote.Trim()
            }),
            now));

        await uow.SaveChangesAsync(ct);

        return new AdminUserDto(
            user.Id,
            user.DisplayName,
            email,
            user.PhoneNumber ?? "Chưa cập nhật",
            "Staff",
            string.IsNullOrWhiteSpace(req.ZoneNote) ? "Nhân viên Kiểm định" : req.ZoneNote.Trim(),
            user.IsActive,
            user.CreatedAt);
    }

    public async Task<AdminUserDto> SetUserActiveAsync(
        Guid adminUserId, Guid targetUserId, UpdateUserStatusRequest req, CancellationToken ct = default)
    {
        if (targetUserId == adminUserId)
        {
            throw new BusinessRuleException("Không thể tự khóa tài khoản Quản trị đang đăng nhập.", "CANNOT_LOCK_SELF");
        }

        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == targetUserId, ct)
            ?? throw new NotFoundException(nameof(AppUser), targetUserId);

        var roles = await userManager.GetRolesAsync(user);
        var primaryRole = ResolvePrimaryRole(roles);
        if (primaryRole == "Admin")
        {
            throw new BusinessRuleException("Không thể khóa tài khoản Quản trị gốc.", "CANNOT_LOCK_ADMIN");
        }

        var oldActive = user.IsActive;
        var now = clock.GetUtcNow();
        user.IsActive = req.IsActive;

        if (!req.IsActive)
        {
            var activeTokens = await db.RefreshTokens
                .Where(t => t.UserId == user.Id && t.RevokedAt == null)
                .ToListAsync(ct);
            foreach (var token in activeTokens)
            {
                token.Revoke(now);
            }
        }

        db.AuditLogs.Add(AuditLog.Create(
            adminUserId,
            "TOGGLE_USER_ACTIVE",
            nameof(AppUser),
            user.Id.ToString(),
            JsonSerializer.Serialize(new { IsActive = oldActive }),
            JsonSerializer.Serialize(new
            {
                IsActive = req.IsActive,
                Email = user.Email,
                DisplayName = user.DisplayName,
                Reason = string.IsNullOrWhiteSpace(req.Reason)
                    ? (req.IsActive ? "Mở khóa tài khoản theo quyết định quản trị" : "Khóa tài khoản vi phạm chính sách sàn")
                    : req.Reason.Trim()
            }),
            now));

        await uow.SaveChangesAsync(ct);

        var allUsers = await GetUsersAsync(ct);
        return allUsers.First(x => x.Id == user.Id);
    }

    public async Task<AdminUserDto> SetUserRoleAsync(
        Guid adminUserId, Guid targetUserId, UpdateUserRoleRequest req, CancellationToken ct = default)
    {
        if (targetUserId == adminUserId)
        {
            throw new BusinessRuleException("Không thể tự thay đổi vai trò tài khoản Quản trị hiện tại.", "CANNOT_CHANGE_OWN_ROLE");
        }

        var targetRole = req.Role?.Trim() ?? string.Empty;
        if (targetRole is not ("Staff" or "Customer"))
        {
            throw new BusinessRuleException("Chỉ hỗ trợ chuyển đổi quyền giữa Customer và Staff.", "INVALID_TARGET_ROLE");
        }

        var user = await userManager.FindByIdAsync(targetUserId.ToString())
            ?? throw new NotFoundException(nameof(AppUser), targetUserId);

        var currentRoles = await userManager.GetRolesAsync(user);
        var oldRole = ResolvePrimaryRole(currentRoles);
        if (oldRole is "Admin" or "Cooperative")
        {
            throw new BusinessRuleException("Không thể thay đổi vai trò của tài khoản Quản trị hoặc Hợp tác xã.", "ROLE_CHANGE_FORBIDDEN");
        }

        if (oldRole != targetRole)
        {
            if (currentRoles.Count > 0)
            {
                await userManager.RemoveFromRolesAsync(user, currentRoles);
            }
            await userManager.AddToRoleAsync(user, targetRole);

            var now = clock.GetUtcNow();
            db.AuditLogs.Add(AuditLog.Create(
                adminUserId,
                "UPDATE_USER_ROLE",
                nameof(AppUser),
                user.Id.ToString(),
                JsonSerializer.Serialize(new { Role = oldRole }),
                JsonSerializer.Serialize(new
                {
                    Role = targetRole,
                    Email = user.Email,
                    DisplayName = user.DisplayName,
                    Reason = string.IsNullOrWhiteSpace(req.Reason)
                        ? (targetRole == "Staff"
                            ? "Cấp quyền Nhân viên Kiểm định cho tài khoản."
                            : "Thu hồi quyền Nhân viên Kiểm định, đưa về Khách hàng.")
                        : req.Reason.Trim()
                }),
                now));

            await uow.SaveChangesAsync(ct);
        }

        var allUsers = await GetUsersAsync(ct);
        return allUsers.First(x => x.Id == user.Id);
    }

    public async Task<IReadOnlyList<AdminAuditLogDto>> GetAuditLogsAsync(CancellationToken ct = default)
    {
        var logs = (await db.AuditLogs.AsNoTracking().ToListAsync(ct))
            .OrderByDescending(a => a.CreatedAt)
            .Take(100)
            .ToList();

        if (logs.Count == 0) return [];

        var actorIds = logs.Select(l => l.ActorUserId).Distinct().ToList();
        var actors = await db.Users.AsNoTracking()
            .Where(u => actorIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, ct);

        var actorRoleRows = await (
            from ur in db.UserRoles.AsNoTracking()
            join r in db.Roles.AsNoTracking() on ur.RoleId equals r.Id
            where actorIds.Contains(ur.UserId)
            select new { ur.UserId, RoleName = r.Name ?? "Staff" }
        ).ToListAsync(ct);

        var actorRoleMap = actorRoleRows
            .GroupBy(x => x.UserId)
            .ToDictionary(g => g.Key, g => ResolvePrimaryRole(g.Select(i => i.RoleName)));

        return logs.Select(l =>
        {
            actors.TryGetValue(l.ActorUserId, out var actor);
            var actorName = actor?.DisplayName ?? actor?.Email ?? "Hệ thống";
            var actorRole = actorRoleMap.TryGetValue(l.ActorUserId, out var r) ? r : "Staff";

            return new AdminAuditLogDto(
                l.Id,
                l.CreatedAt,
                actorName,
                actorRole,
                l.Action,
                l.EntityName,
                l.EntityId,
                l.OldValuesJson,
                l.NewValuesJson);
        }).ToList();
    }

    private async Task<Dictionary<Guid, (string CertName, string CommissionNote)>> LoadPrimaryCertificationsAsync(
        IReadOnlyCollection<Guid> coopIds, CancellationToken ct)
    {
        if (coopIds.Count == 0) return [];

        var rows = await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where coopIds.Contains(cc.CooperativeId) && cc.Status == VerificationStatus.Approved
            select new
            {
                cc.CooperativeId,
                cert.Type,
                cert.Name
            }
        ).ToListAsync(ct);

        return rows
            .GroupBy(r => r.CooperativeId)
            .ToDictionary(g => g.Key, g =>
            {
                var best = g.OrderBy(x => CertTierPriority(x.Type)).First();
                var normalizedName = NormalizeCertName(best.Name);
                var note = best.Type is CertificationType.GlobalGap or CertificationType.Organic or CertificationType.Ocop5
                    ? "Ưu đãi phí sàn 5%"
                    : "Phí nền tảng 6% – 8%";
                return (normalizedName, note);
            });
    }

    private static int CertTierPriority(CertificationType type) => type switch
    {
        CertificationType.GlobalGap => 1,
        CertificationType.Ocop5 => 2,
        CertificationType.Organic => 3,
        CertificationType.VietGap => 4,
        CertificationType.Ocop4 => 5,
        CertificationType.Ocop3 => 6,
        _ => 99
    };

    private static string NormalizeCertName(string name) =>
        name.Replace("GlobalG.A.P.", "GlobalGAP", StringComparison.OrdinalIgnoreCase);

    private static string ResolvePrimaryRole(IEnumerable<string> roles)
    {
        var set = roles.ToHashSet(StringComparer.OrdinalIgnoreCase);
        if (set.Contains("Admin")) return "Admin";
        if (set.Contains("Staff")) return "Staff";
        if (set.Contains("Cooperative")) return "Cooperative";
        return "Customer";
    }

    private static (string Period, string Label, DateTimeOffset StartUtc, DateTimeOffset EndUtc) ResolvePeriod(string? period) =>
        period?.Trim().ToUpperInvariant() switch
        {
            "2026-Q4" => (
                "2026-Q4",
                "Quý IV/2026",
                new DateTimeOffset(2026, 10, 1, 0, 0, 0, TimeSpan.Zero),
                new DateTimeOffset(2027, 1, 1, 0, 0, 0, TimeSpan.Zero)),
            "2026-ALL" => (
                "2026-ALL",
                "Cả năm 2026",
                new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero),
                new DateTimeOffset(2027, 1, 1, 0, 0, 0, TimeSpan.Zero)),
            _ => (
                "2026-12",
                "Tháng 12/2026",
                new DateTimeOffset(2026, 12, 1, 0, 0, 0, TimeSpan.Zero),
                new DateTimeOffset(2027, 1, 1, 0, 0, 0, TimeSpan.Zero)),
        };
}
