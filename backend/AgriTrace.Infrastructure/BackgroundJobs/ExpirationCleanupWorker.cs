using AgriTrace.Domain.Enums;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace AgriTrace.Infrastructure.BackgroundJobs;

public sealed class ExpirationCleanupWorker(
    IServiceScopeFactory scopeFactory,
    TimeProvider clock,
    ILogger<ExpirationCleanupWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
        while (!stoppingToken.IsCancellationRequested && await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                await RunOnceAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Error in ExpirationCleanupWorker.");
            }
        }
    }

    public async Task<(int CancelledOrders, int ExpiredBatches, int ExpiredCerts)> RunOnceAsync(CancellationToken ct = default)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AgriTraceDbContext>();
        var now = clock.GetUtcNow();
        var today = DateOnly.FromDateTime(now.UtcDateTime);

        // 1. Tự hủy các đơn Pending quá hạn 15 phút & hoàn tồn kho về lô
        var pendingOrders = await db.Orders.Include(o => o.Items)
            .Where(o => o.Status == OrderStatus.Pending)
            .ToListAsync(ct);
        var expiredOrders = pendingOrders.Where(o => o.ExpiresAt < now).ToList();

        foreach (var order in expiredOrders)
        {
            order.Cancel("Auto-cancelled: payment window expired.");
            foreach (var item in order.Items)
            {
                var batch = await db.HarvestBatches.FindAsync([item.BatchId], ct);
                batch?.RestoreStock(item.Quantity);
            }
        }

        // 2. Tự chuyển Expired các lô Harvested quá hạn sử dụng
        var expiredBatches = await db.HarvestBatches
            .Where(b => b.Status == BatchStatus.Harvested && b.ExpiryDate.HasValue && b.ExpiryDate.Value < today)
            .ToListAsync(ct);
        foreach (var b in expiredBatches) b.MarkExpired(now);

        // 3. Tự chuyển Expired các chứng nhận đã duyệt nhưng quá hạn
        var expiredCerts = await db.CooperativeCertifications
            .Where(c => c.Status == VerificationStatus.Approved && c.ExpiryDate < today)
            .ToListAsync(ct);
        foreach (var c in expiredCerts) c.MarkExpired(now);

        if (expiredOrders.Count > 0 || expiredBatches.Count > 0 || expiredCerts.Count > 0)
        {
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Cleanup completed: {Orders} orders cancelled, {Batches} batches expired, {Certs} certs expired.",
                expiredOrders.Count, expiredBatches.Count, expiredCerts.Count);
        }

        return (expiredOrders.Count, expiredBatches.Count, expiredCerts.Count);
    }
}