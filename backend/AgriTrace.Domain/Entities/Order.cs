using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Domain.Entities;

public sealed class Order
{
    private readonly List<OrderItem> _items = [];
    public Guid Id { get; private set; }
    public string OrderCode { get; private set; } = string.Empty;
    public Guid CustomerId { get; private set; }
    public int ShippingProvinceId { get; private set; }
    public string ShippingAddress { get; private set; } = string.Empty;
    public decimal SubtotalAmount { get; private set; }
    public decimal ShippingFee { get; private set; }
    public decimal PlatformCommissionAmount { get; private set; }
    public decimal TotalAmount { get; private set; }
    public OrderStatus Status { get; private set; }
    public string IdempotencyKey { get; private set; } = string.Empty;
    public string? CancellationReason { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset ExpiresAt { get; private set; }
    public DateTimeOffset? CompletedAt { get; private set; }
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();
    private Order() {}

    public static Order Create(
        string orderCode, Guid customerId, int shippingProvinceId, string shippingAddress,
        decimal shippingFee, decimal commissionRate, string idempotencyKey,
        IEnumerable<OrderItem> items, DateTimeOffset now, TimeSpan? paymentWindow = null)
    {
        if (string.IsNullOrWhiteSpace(orderCode))
        {
            throw new BusinessRuleException("Order code is required.", "INVALID_ORDER_CODE");
        }
        if (customerId == Guid.Empty)
        {
            throw new BusinessRuleException("Customer is required.", "INVALID_CUSTOMER");
        }
        if (string.IsNullOrWhiteSpace(shippingAddress)) 
        {
            throw new BusinessRuleException("Shipping address is required.", "INVALID_ADDRESS");
        }
        if (shippingFee < 0)
        {
            throw new BusinessRuleException("Shipping fee cannot be negative.", "INVALID_SHIPPING_FEE");
        }
        if (commissionRate is < 0 or > 1)
        {
            throw new BusinessRuleException("Commission rate must be between 0 and 1.", "INVALID_COMMISSION_RATE");
        }
        if (string.IsNullOrWhiteSpace(idempotencyKey))
        {
            throw new BusinessRuleException("Idempotency key is required.", "IDEMPOTENCY_KEY_REQUIRED");
        }
        var itemList = items.ToList();
        if (itemList.Count == 0)
        {
            throw new BusinessRuleException("Order must contain at least one item.", "EMPTY_ORDER");
        }
        var subtotal = itemList.Sum(i => i.LineTotal);
        var commission = Math.Round(subtotal * commissionRate, 2, MidpointRounding.AwayFromZero);
        var order = new Order
        {
            Id = Guid.NewGuid(),
            OrderCode = orderCode.Trim().ToUpperInvariant(),
            CustomerId = customerId,
            ShippingProvinceId = shippingProvinceId,
            ShippingAddress = shippingAddress.Trim(),
            SubtotalAmount = subtotal,
            ShippingFee = shippingFee,
            PlatformCommissionAmount = commission,
            TotalAmount = subtotal + shippingFee,
            Status = OrderStatus.Pending,
            IdempotencyKey = idempotencyKey.Trim(),
            CreatedAt = now,
            ExpiresAt = now.Add(paymentWindow ?? TimeSpan.FromMinutes(15))
        };
        foreach (var item in itemList)
        {
            item.AttachToOrder(order.Id);
            order._items.Add(item);
        }
        return order;
    }
    public void Confirm() => Transition(OrderStatus.Pending, OrderStatus.Confirmed);
    public void StartPacking() => Transition(OrderStatus.Confirmed, OrderStatus.Packing);
    public void Ship() => Transition(OrderStatus.Packing, OrderStatus.Shipping);
    public void Complete(DateTimeOffset now)
    {
        Transition(OrderStatus.Shipping, OrderStatus.Completed);
        CompletedAt = now;
    }
    public void Cancel(string? reason = null)
    {
        if (Status is not (OrderStatus.Pending or OrderStatus.Confirmed))
        {
            throw new BusinessRuleException($"Cannot cancel order in status '{Status}'.", "INVALID_ORDER_TRANSITION");
        }
        Status = OrderStatus.Cancelled;
        CancellationReason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim();
    }
    private void Transition(OrderStatus expected, OrderStatus next)
    {
        if (Status != expected)
        {
            throw new BusinessRuleException($"Cannot move order from '{Status}' to '{next}'.", "INVALID_ORDER_TRANSITION");
        }
        Status = next;
    }
}

public sealed class OrderItem
{
    public Guid Id { get; private set; }
    public Guid OrderId { get; private set; }
    public Guid BatchId { get; private set; }
    public Guid ProductId { get; private set; }
    public Guid CooperativeId { get; private set; }
    public decimal Quantity { get; private set; }
    public decimal UnitPrice { get; private set; }
    public decimal LineTotal { get; private set; }
    private OrderItem() {}
    public static OrderItem Create(Guid batchId, Guid productId, Guid cooperativeId, decimal quantity, decimal unitPrice)
    {
        if (quantity <= 0)
        {
            throw new BusinessRuleException("Item quantity must be positive.", "INVALID_QUANTITY");
        }
        if (unitPrice <= 0)
        {
            throw new BusinessRuleException("Unit price must be positive.", "INVALID_PRICE");
        }
        return new OrderItem
        {
            Id = Guid.NewGuid(),
            BatchId = batchId,
            ProductId = productId,
            CooperativeId = cooperativeId,
            Quantity = quantity,
            UnitPrice = unitPrice,
            LineTotal = Math.Round(quantity * unitPrice, 2, MidpointRounding.AwayFromZero)
        };
    }
    internal void AttachToOrder(Guid orderId) => OrderId = orderId;
}