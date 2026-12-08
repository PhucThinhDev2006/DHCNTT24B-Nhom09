using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class HarvestBatch
{
    public Guid Id { get; private set; }
    public Guid ProductId { get; private set; }
    public Guid CooperativeId { get; private set; }
    public string BatchCode { get; private set; } = string.Empty;
    public DateOnly PlantingDate { get; private set; }
    public DateTimeOffset? SafeHarvestDate { get; private set; }
    public DateTimeOffset? HarvestedAt { get; private set; }
    public DateOnly? ExpiryDate { get; private set; }
    public decimal InitialQuantity { get; private set; }
    public decimal AvailableQuantity { get; private set; }
    public decimal UnitPrice { get; private set; }
    public BatchStatus Status { get; private set; }
    public string? RecallReason { get; private set; }
    public string? MetadataJson { get; private set; }
    private HarvestBatch() {}
    public static HarvestBatch Create(Guid productId, Guid cooperativeId, string batchCode, DateOnly plantingDate, string? metadataJson = null)
    {
        if (string.IsNullOrWhiteSpace(batchCode))
        {
            throw new BusinessRuleException("Batch code is required.", "INVALID_BATCH_CODE");
        }
        return new HarvestBatch
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            CooperativeId = cooperativeId,
            BatchCode = batchCode.Trim().ToUpperInvariant(),
            PlantingDate = plantingDate,
            Status = BatchStatus.Growing,
            MetadataJson = metadataJson
        };
    }
    public DateTimeOffset CalculateSafeHarvestDate(IEnumerable<FarmingLog> logs)
    {
        var logList = logs.ToList();
        if (logList.Count == 0)
        {
            return new DateTimeOffset(PlantingDate.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        }
        return logList.Max(l => l.SafeDate);
    }

    public void Harvest(
        IEnumerable<FarmingLog> logs, decimal actualQuantity,
        decimal unitPrice, DateOnly expiryDate, DateTimeOffset harvestAt)
    {
        if (Status != BatchStatus.Growing)
        {
            throw new BusinessRuleException($"Only growing batches can be harvested (current: {Status}).", "INVALID_BATCH_STATE");
        }
        var logList = logs.ToList();
        if (logList.Count == 0)
        {
            throw new BusinessRuleException("Cannot harvest a batch without farming logs.", "NO_FARMING_LOGS");
        }
        if (logList.Any(l => !l.IsLocked))
        {
            throw new BusinessRuleException("All farming logs must be locked before harvesting.", "LOGS_NOT_LOCKED");
        }
        var safeDate = CalculateSafeHarvestDate(logList);
        if (harvestAt < safeDate)
        {
            var remainingDays = Math.Ceiling((safeDate - harvestAt).TotalDays);
            throw new BusinessRuleException(
                $"Pre-harvest interval (PHI) not elapsed. Wait {remainingDays} more day(s) until {safeDate:yyyy-MM-dd}.",
                "PHI_NOT_ELAPSED");
        }
        if (actualQuantity <= 0)
        {
            throw new BusinessRuleException("Harvest quantity must be greater than zero.", "INVALID_QUANTITY");
        }
        if (unitPrice <= 0)
        {
            throw new BusinessRuleException("Unit price must be greater than zero.", "INVALID_PRICE");
        }
        if (expiryDate <= DateOnly.FromDateTime(harvestAt.UtcDateTime))
        {
            throw new BusinessRuleException("Expiry date must be after harvest date.", "INVALID_EXPIRY_DATE");
        }
        SafeHarvestDate = safeDate;
        HarvestedAt = harvestAt;
        ExpiryDate = expiryDate;
        InitialQuantity = actualQuantity;
        AvailableQuantity = actualQuantity;
        UnitPrice = unitPrice;
        Status = BatchStatus.Harvested;
    }

    public bool CanBeSoldAt(DateTimeOffset now) =>
        Status == BatchStatus.Harvested
        && AvailableQuantity > 0
        && ExpiryDate.HasValue
        && DateOnly.FromDateTime(now.UtcDateTime) <= ExpiryDate.Value;

    public void DeductStock(decimal quantity, DateTimeOffset now)
    {
        if (!CanBeSoldAt(now))
            throw new BusinessRuleException($"Batch '{BatchCode}' is not available for sale.", "BATCH_NOT_SELLABLE");
        if (quantity <= 0)
            throw new BusinessRuleException("Order quantity must be greater than zero.", "INVALID_QUANTITY");
        if (AvailableQuantity < quantity)
            throw new ConflictException($"Insufficient stock for batch '{BatchCode}'.", "INSUFFICIENT_STOCK");
        AvailableQuantity -= quantity;
        if (AvailableQuantity == 0)
        {
            Status = BatchStatus.SoldOut;
        }
    }
    public void RestoreStock(decimal quantity)
    {
        if (quantity <= 0)
        {
            throw new BusinessRuleException("Restore quantity must be greater than zero.", "INVALID_QUANTITY");
        }
        if (Status == BatchStatus.Recall || Status == BatchStatus.Expired)
        {
            return;
        }
        AvailableQuantity = Math.Min(InitialQuantity, AvailableQuantity + quantity);
        if (Status == BatchStatus.SoldOut && AvailableQuantity > 0)
        {
            Status = BatchStatus.Harvested;
        }
    }
    public void Recall(string reason)
    {
        if (Status == BatchStatus.Growing)
        {
            throw new BusinessRuleException("Cannot recall a batch that has not been harvested.", "INVALID_RECALL_STATE");
        }
        if (Status == BatchStatus.Recall)
        {
            throw new BusinessRuleException("Batch is already recalled.", "ALREADY_RECALLED");
        }
        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new BusinessRuleException("Recall reason is required.", "RECALL_REASON_REQUIRED");
        }
        Status = BatchStatus.Recall;
        AvailableQuantity = 0;
        RecallReason = reason.Trim();
    }
    public void MarkExpired(DateTimeOffset now)
    {
        if (Status == BatchStatus.Harvested && ExpiryDate.HasValue && DateOnly.FromDateTime(now.UtcDateTime) > ExpiryDate.Value)
        {
            Status = BatchStatus.Expired;
        }
    }
}