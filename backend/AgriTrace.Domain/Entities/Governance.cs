using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Review
{
    public Guid Id { get; private set; }
    public Guid OrderItemId { get; private set; }
    public Guid CustomerId { get; private set; }
    public Guid ProductId { get; private set; }
    public int Rating { get; private set; }
    public string Comment { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; private set; }
    private Review() {}

    public static Review Create(Guid orderItemId, Guid customerId, Guid productId, int rating, string comment, DateTimeOffset now)
    {
        if (rating is < 1 or > 5)
        {
            throw new BusinessRuleException("Rating must be between 1 and 5.", "INVALID_RATING");
        }
        return new Review
        {
            Id = Guid.NewGuid(),
            OrderItemId = orderItemId,
            CustomerId = customerId,
            ProductId = productId,
            Rating = rating,
            Comment = comment?.Trim() ?? string.Empty,
            CreatedAt = now
        };
    }
}

public sealed class ViolationReport
{
    public Guid Id { get; private set; }
    public Guid ReporterId { get; private set; }
    public Guid? ProductId { get; private set; }
    public Guid? BatchId { get; private set; }
    public string Reason { get; private set; } = string.Empty;
    public ReportStatus Status { get; private set; }
    public string? ResolutionNote { get; private set; }
    public Guid? HandledBy { get; private set; }
    public DateTimeOffset? HandledAt { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    private ViolationReport() {}
    public static ViolationReport Create(Guid reporterId, Guid? productId, Guid? batchId, string reason, DateTimeOffset now)
    {
        if (productId is null && batchId is null)
        {
            throw new BusinessRuleException("Report must target a product or a harvest batch.", "REPORT_TARGET_REQUIRED");
        }
        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new BusinessRuleException("Report reason is required.", "REPORT_REASON_REQUIRED");
        }
        return new ViolationReport
        {
            Id = Guid.NewGuid(),
            ReporterId = reporterId,
            ProductId = productId,
            BatchId = batchId,
            Reason = reason.Trim(),
            Status = ReportStatus.Open,
            CreatedAt = now
        };
    }
    public void Resolve(Guid staffId, string resolutionNote, DateTimeOffset now) => Close(ReportStatus.Resolved, staffId, resolutionNote, now);

    public void Dismiss(Guid staffId, string resolutionNote, DateTimeOffset now) => Close(ReportStatus.Dismissed, staffId, resolutionNote, now);

    private void Close(ReportStatus target, Guid staffId, string note, DateTimeOffset now)
    {
        if (Status != ReportStatus.Open)
        {
            throw new BusinessRuleException("Only open reports can be handled.", "REPORT_ALREADY_CLOSED");
        }
        if (string.IsNullOrWhiteSpace(note))
        {
            throw new BusinessRuleException("Resolution note is required.", "RESOLUTION_NOTE_REQUIRED");
        }
        Status = target;
        ResolutionNote = note.Trim();
        HandledBy = staffId;
        HandledAt = now;
    }
}

public sealed class AuditLog
{
    public Guid Id { get; private set; }
    public Guid ActorUserId { get; private set; }
    public string Action { get; private set; } = string.Empty;
    public string EntityName { get; private set; } = string.Empty;
    public string EntityId { get; private set; } = string.Empty;
    public string? OldValuesJson { get; private set; }
    public string? NewValuesJson { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    private AuditLog() {}
    public static AuditLog Create(
        Guid actorUserId, string action, string entityName, string entityId,
        string? oldValuesJson, string? newValuesJson, DateTimeOffset now) => new()
        {
            Id = Guid.NewGuid(),
            ActorUserId = actorUserId,
            Action = action.Trim(),
            EntityName = entityName.Trim(),
            EntityId = entityId.Trim(),
            OldValuesJson = oldValuesJson,
            NewValuesJson = newValuesJson,
            CreatedAt = now
        };
}