using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Tests.Domain;

public class TraceabilityDomainTests
{
    private static readonly DateTimeOffset BaseTime = new(2026, 10, 1, 8, 0, 0, TimeSpan.Zero);
    private static (HarvestBatch Batch, FarmingLog Log) CreateGrowingBatchWithPesticideLog(bool lockLog = true)
    {
        var batch = HarvestBatch.Create(Guid.NewGuid(), Guid.NewGuid(), "DT-XOAI-001", new DateOnly(2026, 8, 1));
        var log = FarmingLog.Create(
            batch.Id, 1, LogActivityType.PesticideApplication, "Phun thuốc trừ sâu sinh học",
            "Abamectin 1.8EC", quarantineDays: 14, occurredAt: BaseTime,
            previousHash: FarmingLog.GenesisHash, createdBy: Guid.NewGuid());
        if (lockLog)
        {
            log.Lock(BaseTime.AddHours(1));
        }
        return (batch, log);
    }

    [Fact]
    public void Harvest_ShouldThrow_WhenPreHarvestIntervalNotElapsed()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog(lockLog: true);
        var tooEarly = BaseTime.AddDays(10); // Cần đủ 14 ngày cách ly
        var ex = Assert.Throws<BusinessRuleException>(() =>
            batch.Harvest([log], 100m, 50_000m, new DateOnly(2026, 11, 1), tooEarly));
        Assert.Equal("PHI_NOT_ELAPSED", ex.ErrorCode);
    }

    [Fact]
    public void Harvest_ShouldThrow_WhenAnyLogIsUnlocked()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog(lockLog: false);
        var ex = Assert.Throws<BusinessRuleException>(() =>
            batch.Harvest([log], 100m, 50_000m, new DateOnly(2026, 11, 1), BaseTime.AddDays(15)));
        Assert.Equal("LOGS_NOT_LOCKED", ex.ErrorCode);
    }

    [Fact]
    public void Harvest_ShouldSucceed_WhenLogsLockedAndPhiElapsed()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog(lockLog: true);
        var safeHarvestAt = BaseTime.AddDays(14);
        batch.Harvest([log], 120m, 45_000m, new DateOnly(2026, 11, 1), safeHarvestAt);
        Assert.Equal(BatchStatus.Harvested, batch.Status);
        Assert.Equal(120m, batch.AvailableQuantity);
        Assert.Equal(BaseTime.AddDays(14), batch.SafeHarvestDate);
    }

    [Fact]
    public void FarmingLog_UpdateContent_ShouldThrow_WhenLocked()
    {
        var (_, log) = CreateGrowingBatchWithPesticideLog(lockLog: true);
        var ex = Assert.Throws<BusinessRuleException>(() =>
            log.UpdateContent("Sửa lén nhật ký", "Water", 0));
        Assert.Equal("LOG_LOCKED", ex.ErrorCode);
    }

    [Fact]
    public void FarmingLog_PesticideWithoutQuarantineDays_ShouldThrow()
    {
        var ex = Assert.Throws<BusinessRuleException>(() =>
            FarmingLog.Create(Guid.NewGuid(), 1, LogActivityType.PesticideApplication, "Phun thuốc", "Thuốc A", 0, BaseTime, FarmingLog.GenesisHash, Guid.NewGuid()));
        Assert.Equal("PESTICIDE_PHI_REQUIRED", ex.ErrorCode);
    }

    [Fact]
    public void FarmingLog_HashChain_ShouldVerifyValidChain_AndDetectMismatch()
    {
        var batchId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var log1 = FarmingLog.Create(batchId, 1, LogActivityType.Seeding, "Gieo hạt", null, 0, BaseTime, FarmingLog.GenesisHash, userId);
        var log2 = FarmingLog.Create(batchId, 2, LogActivityType.Fertilizing, "Bón hữu cơ", "Phân trùn quế", 0, BaseTime.AddDays(5), log1.CurrentHash, userId);
        Assert.True(log1.VerifyIntegrity(FarmingLog.GenesisHash));
        Assert.True(log2.VerifyIntegrity(log1.CurrentHash));
        Assert.False(log2.VerifyIntegrity("TAMPERED_HASH"));
    }

    [Fact]
    public void HarvestBatch_DeductStock_ShouldThrowConflict_WhenInsufficient()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog();
        var harvestAt = BaseTime.AddDays(14);
        batch.Harvest([log], 10m, 50_000m, new DateOnly(2026, 11, 1), harvestAt);
        var ex = Assert.Throws<ConflictException>(() => batch.DeductStock(15m, harvestAt.AddDays(1)));
        Assert.Equal("INSUFFICIENT_STOCK", ex.ErrorCode);
    }

    [Fact]
    public void HarvestBatch_DeductToZero_ShouldMarkSoldOut_AndRestoreBackToHarvested()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog();
        var harvestAt = BaseTime.AddDays(14);
        batch.Harvest([log], 10m, 50_000m, new DateOnly(2026, 11, 1), harvestAt);
        batch.DeductStock(10m, harvestAt.AddDays(1));
        Assert.Equal(BatchStatus.SoldOut, batch.Status);
        batch.RestoreStock(4m);
        Assert.Equal(BatchStatus.Harvested, batch.Status);
        Assert.Equal(4m, batch.AvailableQuantity);
    }

    [Fact]
    public void HarvestBatch_Recall_ShouldZeroStockAndMarkRecalled()
    {
        var (batch, log) = CreateGrowingBatchWithPesticideLog();
        batch.Harvest([log], 50m, 50_000m, new DateOnly(2026, 11, 1), BaseTime.AddDays(14));
        batch.Recall("Phát hiện dư lượng vượt ngưỡng");
        Assert.Equal(BatchStatus.Recall, batch.Status);
        Assert.Equal(0m, batch.AvailableQuantity);
        Assert.False(batch.CanBeSoldAt(BaseTime.AddDays(15)));
    }

    [Fact]
    public void QrStamp_Revoke_ShouldInvalidateStamp()
    {
        var qr = QrStamp.Create(Guid.NewGuid(), "hash123", "payload.sig", BaseTime, BaseTime.AddDays(30));
        Assert.True(qr.IsValidAt(BaseTime.AddDays(1)));
        qr.Revoke("Batch recalled");
        Assert.False(qr.IsValidAt(BaseTime.AddDays(1)));
    }
}