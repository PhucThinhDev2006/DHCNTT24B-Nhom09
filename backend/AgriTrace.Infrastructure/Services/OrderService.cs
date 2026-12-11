using AgriTrace.Application.Commerce;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Domain.Interfaces;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Infrastructure.Services;

public sealed class OrderService(
    AgriTraceDbContext db,
    ICooperativeRepository coopRepo,
    IHarvestBatchRepository batchRepo,
    IOrderRepository orderRepo,
    IUnitOfWork uow,
    IShippingFeeStrategy shippingStrategy,
    ICommissionStrategy commissionStrategy,
    TimeProvider clock) : IOrderService
{
    public async Task<OrderDto> PlaceOrderAsync(Guid customerId, string idempotencyKey, PlaceOrderRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(idempotencyKey))
        {
            throw new BusinessRuleException("Header 'Idempotency-Key' is required.", "IDEMPOTENCY_KEY_REQUIRED");
        }
        if (req.Items is null || req.Items.Count == 0)
        {
            throw new BusinessRuleException("Order must contain at least one item.", "EMPTY_ORDER");
        }

        // 1. Kiểm tra Idempotency-Key: nếu khách bấm đặt hàng trùng do mạng lag → trả lại đúng đơn đã tạo
        var existing = await orderRepo.GetByIdempotencyKeyAsync(idempotencyKey, ct);
        if (existing is not null)
        {
            if (existing.CustomerId != customerId)
            {
                throw new ConflictException("Idempotency key already used by another account.", "IDEMPOTENCY_KEY_CONFLICT");
            }
            return MapOrder(existing);
        }

        // 2. Lấy miền giao hàng (Destination Region)
        var destRegion = await (
            from pr in db.Provinces.AsNoTracking()
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            where pr.Id == req.ShippingProvinceId
            select (RegionCode?)r.Code
        ).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(nameof(Province), req.ShippingProvinceId);

        // Gom các dòng trùng BatchId để tránh trừ kho lặp
        var mergedLines = req.Items
            .GroupBy(i => i.BatchId)
            .Select(g => new OrderLineRequest(g.Key, g.Sum(x => x.Quantity)))
            .ToList();

        Order? createdOrder = null;
        var now = clock.GetUtcNow();
        var today = DateOnly.FromDateTime(now.UtcDateTime);

        // 3. Chạy trọn luồng kiểm tra + trừ kho (xmin) + tạo đơn trong 1 Transaction ACID
        await uow.ExecuteInTransactionAsync(async innerCt =>
        {
            var orderItems = new List<OrderItem>();
            RegionCode? originRegion = null;
            CertificationType? bestCert = null;

            foreach (var line in mergedLines)
            {
                var batch = await batchRepo.GetByIdAsync(line.BatchId, innerCt)
                    ?? throw new NotFoundException(nameof(HarvestBatch), line.BatchId);

                var coop = await coopRepo.GetByIdAsync(batch.CooperativeId, innerCt)
                    ?? throw new NotFoundException(nameof(Cooperative), batch.CooperativeId);
                if (!coop.IsApproved || !await coopRepo.HasValidCertificationAsync(coop.Id, now, innerCt))
                {
                    throw new BusinessRuleException($"Cooperative '{coop.Name}' has no valid certification.", "NO_VALID_CERTIFICATION");
                }

                // Kiểm tra lô Harvested còn hạn & trừ kho (xmin bảo vệ Race Condition khi SaveChanges)
                batch.DeductStock(line.Quantity, now);
                orderItems.Add(OrderItem.Create(batch.Id, batch.ProductId, batch.CooperativeId, line.Quantity, batch.UnitPrice));

                if (originRegion is null)
                {
                    originRegion = await (
                        from pr in db.Provinces.AsNoTracking()
                        join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
                        where pr.Id == coop.ProvinceId
                        select r.Code
                    ).FirstAsync(innerCt);

                    bestCert = await (
                        from cc in db.CooperativeCertifications.AsNoTracking()
                        join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
                        where cc.CooperativeId == coop.Id && cc.Status == VerificationStatus.Approved && cc.ExpiryDate >= today
                        select (CertificationType?)cert.Type
                    ).FirstOrDefaultAsync(innerCt);
                }
            }

            var subtotal = orderItems.Sum(i => i.LineTotal);
            var shippingFee = shippingStrategy.Calculate(originRegion!.Value, destRegion, subtotal);
            var commissionRate = commissionStrategy.GetRate(bestCert);
            var orderCode = $"ORD-{now:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";

            createdOrder = Order.Create(
                orderCode, customerId, req.ShippingProvinceId, req.ShippingAddress,
                shippingFee, commissionRate, idempotencyKey, orderItems, now);

            await orderRepo.AddAsync(createdOrder, innerCt);
            await uow.SaveChangesAsync(innerCt);
        }, ct);

        return MapOrder(createdOrder!);
    }

    public async Task<IReadOnlyList<OrderDto>> GetCustomerOrdersAsync(Guid customerId, CancellationToken ct = default)
    {
        var orders = await db.Orders.AsNoTracking()
            .Include(o => o.Items)
            .Where(o => o.CustomerId == customerId)
            .ToListAsync(ct);
        return orders.OrderByDescending(o => o.CreatedAt).Select(MapOrder).ToList();
    }

    public async Task<IReadOnlyList<OrderDto>> GetCooperativeOrdersAsync(Guid coopOwnerUserId, CancellationToken ct = default)
    {
        var coopIds = await db.Cooperatives.AsNoTracking()
            .Where(c => c.OwnerUserId == coopOwnerUserId)
            .Select(c => c.Id)
            .ToListAsync(ct);

        var orders = await db.Orders.AsNoTracking()
            .Include(o => o.Items)
            .Where(o => o.Items.Any(i => coopIds.Contains(i.CooperativeId)))
            .ToListAsync(ct);
        return orders.OrderByDescending(o => o.CreatedAt).Select(MapOrder).ToList();
    }

    public async Task<OrderDto> GetByIdAsync(Guid callerUserId, string callerRole, Guid orderId, CancellationToken ct = default)
    {
        var order = await orderRepo.GetWithItemsAsync(orderId, ct)
            ?? throw new NotFoundException(nameof(Order), orderId);

        if (callerRole is Roles.Admin or Roles.Staff)
        {
            return MapOrder(order);
        }
        if (order.CustomerId == callerUserId)
        {
            return MapOrder(order);
        }

        if (callerRole == Roles.Cooperative)
        {
            var coopIds = await db.Cooperatives.AsNoTracking()
                .Where(c => c.OwnerUserId == callerUserId)
                .Select(c => c.Id)
                .ToListAsync(ct);
            if (order.Items.Any(i => coopIds.Contains(i.CooperativeId)))
                return MapOrder(order);
        }

        throw new UnauthorizedAccessException("You do not have permission to view this order.");
    }

    public async Task<OrderDto> CancelOrderAsync(Guid customerId, Guid orderId, CancelOrderRequest req, CancellationToken ct = default)
    {
        Order? order = null;
        await uow.ExecuteInTransactionAsync(async innerCt =>
        {
            order = await orderRepo.GetWithItemsAsync(orderId, innerCt)
                ?? throw new NotFoundException(nameof(Order), orderId);
            if (order.CustomerId != customerId)
            {
                throw new UnauthorizedAccessException("You do not own this order.");
            }

            order.Cancel(req.Reason); // Chặn nếu đã Shipping/Completed

            // Hoàn tồn kho về từng lô tương ứng
            foreach (var item in order.Items)
            {
                var batch = await batchRepo.GetByIdAsync(item.BatchId, innerCt);
                batch?.RestoreStock(item.Quantity);
            }

            await uow.SaveChangesAsync(innerCt);
        }, ct);

        return MapOrder(order!);
    }

    public async Task<OrderDto> AdvanceStatusAsync(Guid coopOwnerUserId, Guid orderId, AdvanceOrderRequest req, CancellationToken ct = default)
    {
        var order = await orderRepo.GetWithItemsAsync(orderId, ct)
            ?? throw new NotFoundException(nameof(Order), orderId);

        var coopIds = await db.Cooperatives.AsNoTracking()
            .Where(c => c.OwnerUserId == coopOwnerUserId)
            .Select(c => c.Id)
            .ToListAsync(ct);
        if (!order.Items.Any(i => coopIds.Contains(i.CooperativeId)))
        {
            throw new UnauthorizedAccessException("You do not own any items in this order.");
        }

        switch (req.NextStatus)
        {
            case OrderStatus.Confirmed: order.Confirm(); break;
            case OrderStatus.Packing: order.StartPacking(); break;
            case OrderStatus.Shipping: order.Ship(); break;
            case OrderStatus.Completed: order.Complete(clock.GetUtcNow()); break;
            default:
                throw new BusinessRuleException($"Unsupported status transition to '{req.NextStatus}'.", "INVALID_ORDER_TRANSITION");
        }

        await uow.SaveChangesAsync(ct);
        return MapOrder(order);
    }

    private static OrderDto MapOrder(Order o) => new(
        o.Id, o.OrderCode, o.CustomerId, o.ShippingProvinceId, o.ShippingAddress,
        o.SubtotalAmount, o.ShippingFee, o.PlatformCommissionAmount, o.TotalAmount,
        o.Status.ToString(), o.IdempotencyKey, o.CancellationReason,
        o.CreatedAt, o.ExpiresAt, o.CompletedAt,
        o.Items.Select(i => new OrderItemDto(i.Id, i.BatchId, i.ProductId, i.CooperativeId, i.Quantity, i.UnitPrice, i.LineTotal)).ToList());

    public async Task<ReviewDto> CreateReviewAsync(Guid customerId, CreateReviewRequest req, CancellationToken ct = default)
    {
        if (!await orderRepo.HasCompletedOrderItemAsync(customerId, req.OrderItemId, ct))
            throw new BusinessRuleException("Only customers with a completed order can review this item.", "ONLY_COMPLETED_ORDER_CAN_REVIEW");

        if (await db.Reviews.AnyAsync(r => r.OrderItemId == req.OrderItemId, ct))
            throw new ConflictException("This order item has already been reviewed.", "ALREADY_REVIEWED");

        var item = await db.OrderItems.AsNoTracking().FirstAsync(i => i.Id == req.OrderItemId, ct);
        var review = Review.Create(req.OrderItemId, customerId, item.ProductId, req.Rating, req.Comment, clock.GetUtcNow());
        db.Reviews.Add(review);
        await uow.SaveChangesAsync(ct);

        var customerName = await db.Users.AsNoTracking()
            .Where(u => u.Id == customerId).Select(u => u.DisplayName).FirstOrDefaultAsync(ct) ?? "Customer";
        return new ReviewDto(review.Id, review.OrderItemId, review.ProductId, customerName, review.Rating, review.Comment, review.CreatedAt);
    }

    public async Task<IReadOnlyList<ReviewDto>> GetProductReviewsAsync(Guid productId, CancellationToken ct = default)
    {
        var list = await (
            from r in db.Reviews.AsNoTracking()
            join u in db.Users.AsNoTracking() on r.CustomerId equals u.Id
            where r.ProductId == productId
            select new ReviewDto(r.Id, r.OrderItemId, r.ProductId, u.DisplayName, r.Rating, r.Comment, r.CreatedAt)
        ).ToListAsync(ct);
        return list.OrderByDescending(r => r.CreatedAt).ToList();
    }
}