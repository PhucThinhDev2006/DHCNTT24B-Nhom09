using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Tests.Domain;

public class CommerceAndCertificationDomainTests
{
    private static readonly DateTimeOffset Now = new(2026, 10, 15, 10, 0, 0, TimeSpan.Zero);

    [Fact]
    public void CooperativeCertification_IsValidAt_ShouldReturnFalse_WhenExpired()
    {
        var cert = CooperativeCertification.Create(
            Guid.NewGuid(), 1, "VG-DT-2026",
            new DateOnly(2025, 1, 1), new DateOnly(2026, 10, 10), "https://example.com/cert.pdf");
        cert.Approve(Guid.NewGuid(), new DateTimeOffset(2025, 1, 2, 0, 0, 0, TimeSpan.Zero));
        Assert.False(cert.IsValidAt(Now)); // 2026-10-15 > 2026-10-10
    }

    [Fact]
    public void CooperativeCertification_Approve_ShouldThrow_WhenAlreadyExpired()
    {
        var cert = CooperativeCertification.Create(
            Guid.NewGuid(), 1, "VG-DT-OLD",
            new DateOnly(2024, 1, 1), new DateOnly(2025, 1, 1), "https://example.com/old.pdf");
        var ex = Assert.Throws<BusinessRuleException>(() => cert.Approve(Guid.NewGuid(), Now));
        Assert.Equal("CERT_EXPIRED", ex.ErrorCode);
    }

    [Fact]
    public void Order_Lifecycle_ShouldFollowStrictOrder_AndComputeTotals()
    {
        var item = OrderItem.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), quantity: 2m, unitPrice: 100_000m);
        var order = Order.Create("ORD-001", Guid.NewGuid(), 66, "Cao Lãnh, Đồng Tháp", 30_000m, 0.05m, "idem-1", [item], Now);
        Assert.Equal(200_000m, order.SubtotalAmount);
        Assert.Equal(10_000m, order.PlatformCommissionAmount);
        Assert.Equal(230_000m, order.TotalAmount);
        order.Confirm();
        order.StartPacking();
        order.Ship();
        order.Complete(Now.AddDays(2));
        Assert.Equal(OrderStatus.Completed, order.Status);
        Assert.Equal(Now.AddDays(2), order.CompletedAt);
    }

    [Fact]
    public void Order_Transition_ShouldThrow_WhenSkippingStates()
    {
        var item = OrderItem.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), 1m, 50_000m);
        var order = Order.Create("ORD-002", Guid.NewGuid(), 66, "Đồng Tháp", 20_000m, 0.05m, "idem-2", [item], Now);
        var ex = Assert.Throws<BusinessRuleException>(() => order.Ship()); // Pending -> Shipping (sai!)
        Assert.Equal("INVALID_ORDER_TRANSITION", ex.ErrorCode);
    }

    [Fact]
    public void Order_Cancel_ShouldThrow_WhenAlreadyShipping()
    {
        var item = OrderItem.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), 1m, 50_000m);
        var order = Order.Create("ORD-003", Guid.NewGuid(), 66, "Đồng Tháp", 20_000m, 0.05m, "idem-3", [item], Now);
        order.Confirm();
        order.StartPacking();
        order.Ship();
        var ex = Assert.Throws<BusinessRuleException>(() => order.Cancel("Đổi ý"));
        Assert.Equal("INVALID_ORDER_TRANSITION", ex.ErrorCode);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public void Review_Create_ShouldThrow_WhenRatingOutOfRange(int invalidRating)
    {
        var ex = Assert.Throws<BusinessRuleException>(() =>
            Review.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), invalidRating, "Test", Now));
        Assert.Equal("INVALID_RATING", ex.ErrorCode);
    }

    [Fact]
    public void ViolationReport_ShouldNotAllowRehandling_AfterResolved()
    {
        var report = ViolationReport.Create(Guid.NewGuid(), Guid.NewGuid(), null, "Hàng hư hỏng", Now);
        report.Resolve(Guid.NewGuid(), "Đã tạm ngưng sản phẩm", Now.AddHours(2));
        var ex = Assert.Throws<BusinessRuleException>(() =>
            report.Dismiss(Guid.NewGuid(), "Bỏ qua", Now.AddHours(3)));
        Assert.Equal("REPORT_ALREADY_CLOSED", ex.ErrorCode);
    }
}