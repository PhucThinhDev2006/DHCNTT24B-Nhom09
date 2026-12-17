using AgriTrace.Application.Traceability;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace AgriTrace.Infrastructure.Persistence;

public static class DbSeeder
{
    private static readonly string[] Roles = ["Admin", "Staff", "Cooperative", "Customer"];
    public static async Task SeedAsync(IServiceProvider services, CancellationToken ct = default)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AgriTraceDbContext>();
        var roleMgr = scope.ServiceProvider.GetRequiredService<RoleManager<AppRole>>();
        var userMgr = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var now = DateTimeOffset.UtcNow;

        // 1. Seed 4 Roles & 4 tài khoản mẫu (khớp README.md)
        foreach (var role in Roles)
        {
            if (!await roleMgr.RoleExistsAsync(role))
            {
                await roleMgr.CreateAsync(new AppRole(role));
            }
        }
        var admin = await EnsureUserAsync(userMgr, "admin@agritrace.vn", "Admin@123456", "Quản trị viên AgriTrace", "Admin");
        var staff = await EnsureUserAsync(userMgr, "staff@agritrace.vn", "Staff@123456", "Nhân viên Kiểm định", "Staff");
        var coopOwner = await EnsureUserAsync(userMgr, "htx.dongthap@agritrace.vn", "Coop@123456", "HTX Nông sản Đồng Tháp", "Cooperative");
        await EnsureUserAsync(userMgr, "customer@agritrace.vn", "Customer@123456", "Khách hàng Mẫu", "Customer");

        // 2. Seed 3 Miền
        if (!await db.Regions.AnyAsync(ct))
        {
            db.Regions.AddRange(
                Region.Create(1, RegionCode.North, "Miền Bắc"),
                Region.Create(2, RegionCode.Central, "Miền Trung"),
                Region.Create(3, RegionCode.South, "Miền Nam"));
            await db.SaveChangesAsync(ct);
        }

        // 3. Seed đủ 63 Tỉnh/Thành phố (25 Bắc + 19 Trung + 19 Nam)
        if (!await db.Provinces.AnyAsync(ct))
        {
            db.Provinces.AddRange(GetAll63Provinces());
            await db.SaveChangesAsync(ct);
        }

        // 4. Seed 6 chuẩn Chứng nhận
        if (!await db.Certifications.AnyAsync(ct))
        {
            db.Certifications.AddRange(
                Certification.Create(1, CertificationType.Ocop3, "OCOP 3 Sao", "UBND Cấp Huyện"),
                Certification.Create(2, CertificationType.Ocop4, "OCOP 4 Sao", "UBND Cấp Tỉnh"),
                Certification.Create(3, CertificationType.Ocop5, "OCOP 5 Sao Quốc gia", "Bộ NN&PTNT"),
                Certification.Create(4, CertificationType.VietGap, "VietGAP", "Cục Trồng trọt"),
                Certification.Create(5, CertificationType.GlobalGap, "GlobalG.A.P.", "GlobalG.A.P. International"),
                Certification.Create(6, CertificationType.Organic, "Hữu cơ Việt Nam (TCVN)", "Bộ Khoa học & Công nghệ"));
            await db.SaveChangesAsync(ct);
        }

        // 5. Seed 6 HTX đại diện 3 miền (có Đồng Tháp), chứng nhận, 15 SP đặc sản & lô thu hoạch mẫu
        if (!await db.Cooperatives.AnyAsync(ct))
        {
            var coops = new[]
            {
                // Miền Bắc: Bắc Giang (id 3), Thái Nguyên (id 22)
                Cooperative.Create(coopOwner.Id, 3, "HTX Nông sản Lục Ngạn", "2400112201", "Lục Ngạn, Bắc Giang", now),
                Cooperative.Create(coopOwner.Id, 22, "HTX Chè Tân Cương Xanh", "4600112202", "Tân Cương, Thái Nguyên", now),
                // Miền Trung: Lâm Đồng (id 36), Đắk Lắk (id 31)
                Cooperative.Create(coopOwner.Id, 36, "HTX Rau Hoa & Cà phê Cầu Đất", "5800112203", "Xuân Trường, Đà Lạt, Lâm Đồng", now),
                Cooperative.Create(coopOwner.Id, 31, "HTX Nông sản Buôn Ma Thuột", "6000112204", "TP. Buôn Ma Thuột, Đắk Lắk", now),
                // Miền Nam: Đồng Tháp (id 52) — điểm nhấn ĐBSCL
                Cooperative.Create(coopOwner.Id, 52, "HTX Xoài Cao Lãnh Đồng Tháp", "1400112205", "Mỹ Xương, Cao Lãnh, Đồng Tháp", now),
                Cooperative.Create(coopOwner.Id, 52, "HTX Sen & Quýt Hồng Đồng Tháp", "1400112206", "Tháp Mười, Đồng Tháp", now)
            };

            foreach (var c in coops) c.Approve(admin.Id, now);
            db.Cooperatives.AddRange(coops);
            await db.SaveChangesAsync(ct);
            var issued = DateOnly.FromDateTime(now.UtcDateTime.AddMonths(-6));
            var expiry = DateOnly.FromDateTime(now.UtcDateTime.AddYears(2));
            for (var i = 0; i < coops.Length; i++)
            {
                var cert = CooperativeCertification.Create(
                    coops[i].Id, (i % 6) + 1, $"CERT-VN-2026-00{i + 1}",
                    issued, expiry, $"https://agritrace.vn/certs/cert-00{i + 1}.pdf");
                cert.Approve(staff.Id, now);
                db.CooperativeCertifications.Add(cert);
            }

            // 15 sản phẩm đặc sản 3 miền kèm ảnh thực tế lưu trong wwwroot/uploads/products/
            var productSpecs = new (int CoopIdx, string Cat, string Name, string Unit, decimal Price, string Code, string[] Images)[]
            {
                (0, "Trái cây", "Vải thiều Lục Ngạn VietGAP", "kg", 65_000m, "BG-VAI-001", [
                    "/uploads/products/373321d58ba34850a0bafca9de8e627e.jpg",
                    "/uploads/products/22075b18526746dc92e327c09e7ef8a4.jpg",
                    "/uploads/products/37e67fca17244cfcb1f2e728ecfb4321.jpg"
                ]),
                (0, "Trái cây", "Cam đường Canh Bắc Giang", "kg", 55_000m, "BG-CAM-002", [
                    "/uploads/products/db7ae84479974b95b3299f5b832506a0.jpg",
                    "/uploads/products/5a1a8b270c3f40b8a47e5086a3fccb15.jpg",
                    "/uploads/products/93847df9f0fe4689a1d7042c569730ce.jpg"
                ]),
                (1, "Trà & Đồ uống", "Chè nõn tôm Tân Cương OCOP 5 sao", "hộp 500g", 280_000m, "TN-CHE-001", []),
                (1, "Trà & Đồ uống", "Trà móc câu Hữu cơ Thái Nguyên", "hộp 500g", 190_000m, "TN-TRA-002", [
                    "/uploads/products/08c19621812b4ccfbdf68bb670d6cf6c.webp",
                    "/uploads/products/2a1fc5fdcf5b4126858fa7e4466edc06.jpg",
                    "/uploads/products/d813f2ea6c6448b9ab0bf923f05af890.jpg"
                ]),
                (1, "Đặc sản khô", "Miến dong Việt Cường OCOP 4 sao", "kg", 95_000m, "TN-MIEN-003", [
                    "/uploads/products/956ada8273e44813a997789eaa952039.jpg",
                    "/uploads/products/78e041507b914edfac7c77eb83e7ee97.jpg"
                ]),
                (2, "Cà phê", "Cà phê Arabica Cầu Đất GlobalGAP", "kg", 320_000m, "LD-CAFE-001", []),
                (2, "Trái cây", "Dâu tây Nhật Đà Lạt VietGAP", "hộp 500g", 160_000m, "LD-DAU-002", [
                    "/uploads/products/0fbabdbec1654e1cae243a97b2554c91.jpg",
                    "/uploads/products/3f45ed07b0744a62bf757be2f1954429.jpg",
                    "/uploads/products/4f4a45f90ca14a9d891b410929de9694.jpg"
                ]),
                (2, "Rau củ", "Atiso đỏ sấy khô Đà Lạt", "hộp 300g", 120_000m, "LD-ATI-003", [
                    "/uploads/products/atiso-do-1.jpg",
                    "/uploads/products/atiso-do-2.jpg",
                    "/uploads/products/atiso-do-3.jpg"
                ]),
                (3, "Cà phê", "Cà phê Robusta Honey Buôn Ma Thuột", "kg", 210_000m, "DL-ROB-001", []),
                (3, "Hạt dinh dưỡng", "Hạt Macca Đắk Lắk OCOP 4 sao", "hộp 500g", 175_000m, "DL-MAC-002", [
                    "/uploads/products/a65fa2e2340f4b15b09586c07832c7a1.jpg",
                    "/uploads/products/4226765a046a4c5287d1d88d1f7d7691.jpg",
                    "/uploads/products/ae8a3b66ea7743ef8872809e54d88828.jpg"
                ]),
                (4, "Trái cây", "Xoài Cát Chu Cao Lãnh GlobalGAP", "kg", 75_000m, "DT-XOAI-001", []),
                (4, "Trái cây", "Xoài Cát Hòa Lộc Mỹ Xương", "kg", 98_000m, "DT-XHL-002", [
                    "/uploads/products/483c9c731eab4cebb89de13bb32430ce.jpg",
                    "/uploads/products/8dcb045b2ff144aca2ce0db8d5704b28.jpg",
                    "/uploads/products/ccdd54fda9784c68b5e303b30b582a38.jpg"
                ]),
                (4, "Đặc sản khô", "Xoài sấy dẻo Cao Lãnh OCOP 4 sao", "gói 250g", 85_000m, "DT-XSD-003", [
                    "/uploads/products/52d2b21bcd934814affcde389b0a37dd.jpg",
                    "/uploads/products/ce2c7593edf44225ac4a0ae3e9f94a15.jpg"
                ]),
                (5, "Đặc sản Sen", "Hạt sen sấy Tháp Mười OCOP 5 sao", "hộp 250g", 110_000m, "DT-SEN-001", [
                    "/uploads/products/c4fd13c1d5bf4bd1b9ae811010ff4e2c.jpg",
                    "/uploads/products/65e214eb07594288a7226e9bd28f387c.jpg",
                    "/uploads/products/07d37bb6f01f43149f9a2fc8e490d0c3.jpg"
                ]),
                (5, "Trái cây", "Quýt hồng Lai Vung VietGAP", "kg", 82_000m, "DT-QUYT-002", [
                    "/uploads/products/7de86685c4e1408cb40cb57113090b7f.jpg",
                    "/uploads/products/5d0d2243956841f2b30884d4c200db49.webp"
                ])
            };
            foreach (var s in productSpecs)
            {
                var coop = coops[s.CoopIdx];
                var metadataJson = s.Images.Length > 0
                    ? System.Text.Json.JsonSerializer.Serialize(new
                    {
                        origin = "Vietnam",
                        standard = "Certified",
                        imageUrl = s.Images[0],
                        imageUrls = s.Images
                    })
                    : """{"origin":"Vietnam","standard":"Certified"}""";
                var product = Product.Create(
                    coop.Id, s.Cat, s.Name, $"Đặc sản đạt chuẩn từ {coop.Name}",
                    s.Unit, s.Price, metadataJson, now);
                db.Products.Add(product);

                // Tạo 1 lô đã thu hoạch hợp lệ (đã qua cách ly 14 ngày & khóa nhật ký Hash Chain)
                var plantDate = DateOnly.FromDateTime(now.UtcDateTime.AddDays(-60));
                var batch = HarvestBatch.Create(product.Id, coop.Id, s.Code, plantDate);

                var log1 = FarmingLog.Create(batch.Id, 1, LogActivityType.Seeding, "Xuống giống đạt chuẩn", null, 0, now.AddDays(-55), FarmingLog.GenesisHash, coopOwner.Id);
                var log2 = FarmingLog.Create(batch.Id, 2, LogActivityType.PesticideApplication, "Phun chế phẩm sinh học", "Bio-Abamectin", 14, now.AddDays(-20), log1.CurrentHash, coopOwner.Id);
                log1.Lock(now.AddDays(-54));
                log2.Lock(now.AddDays(-19));
                batch.Harvest([log1, log2], 200m, s.Price, DateOnly.FromDateTime(now.UtcDateTime.AddDays(30)), now.AddDays(-2));
                db.HarvestBatches.Add(batch);
                db.FarmingLogs.AddRange(log1, log2);
            }
            await db.SaveChangesAsync(ct);
        }

        // 6. Đảm bảo mọi lô đã thu hoạch đều có tem QR chữ ký số để tra cứu công khai
        var qrTokenService = scope.ServiceProvider.GetService<IQrTokenService>();
        if (qrTokenService is not null)
        {
            var batchesMissingQr = await db.HarvestBatches
                .Where(b => b.Status == BatchStatus.Harvested && !db.QrStamps.Any(q => q.BatchId == b.Id))
                .ToListAsync(ct);

            foreach (var batch in batchesMissingQr)
            {
                var qrExpiry = batch.ExpiryDate.HasValue
                    ? new DateTimeOffset(batch.ExpiryDate.Value.ToDateTime(TimeOnly.MaxValue), TimeSpan.Zero)
                    : now.AddDays(30);
                var generated = qrTokenService.Generate(batch.Id, batch.BatchCode, qrExpiry);
                db.QrStamps.Add(QrStamp.Create(batch.Id, generated.TokenHash, generated.SignedPayload, generated.IssuedAt, generated.ExpiresAt));
            }

            if (batchesMissingQr.Count > 0)
            {
                await db.SaveChangesAsync(ct);
            }
        }

        // 7. Seed 2 báo cáo vi phạm mẫu nếu chưa có để Staff kiểm tra luồng xử lý thật
        if (!await db.ViolationReports.AnyAsync(ct))
        {
            var customer = await userMgr.FindByEmailAsync("customer@agritrace.vn");
            var quytBatch = await db.HarvestBatches.AsNoTracking().FirstOrDefaultAsync(b => b.BatchCode == "DT-QUYT-002", ct);
            var camBatch = await db.HarvestBatches.AsNoTracking().FirstOrDefaultAsync(b => b.BatchCode == "BG-CAM-002", ct);
            if (customer is not null && quytBatch is not null)
            {
                db.ViolationReports.Add(ViolationReport.Create(
                    customer.Id,
                    quytBatch.ProductId,
                    quytBatch.Id,
                    "Tem niêm phong thùng hàng có dấu hiệu bong tróc nhẹ khi giao nhận, đề nghị kiểm định xác minh lại nguồn lô.",
                    now.AddHours(-6)));
            }
            if (customer is not null && camBatch is not null)
            {
                db.ViolationReports.Add(ViolationReport.Create(
                    customer.Id,
                    camBatch.ProductId,
                    camBatch.Id,
                    "Trọng lượng giao thực tế chênh lệch 300g so với nhãn quy cách đóng thùng.",
                    now.AddDays(-1)));
            }
            await db.SaveChangesAsync(ct);
        }

        // 8. Seed đơn hàng hoàn tất trải đều 3 miền & các kỳ 2026 để báo cáo doanh thu Dapper có dữ liệu thực
        if (!await db.Orders.AnyAsync(o => o.OrderCode.StartsWith("ORD-SEED-"), ct))
        {
            var customer = await userMgr.FindByEmailAsync("customer@agritrace.vn");
            if (customer is not null)
            {
                var seededBatches = await db.HarvestBatches.AsNoTracking()
                    .Where(b => b.Status == BatchStatus.Harvested)
                    .ToDictionaryAsync(b => b.BatchCode, ct);

                var orderSpecs = new (string Code, string BatchCode, decimal Qty, decimal CommissionRate, int ShipProvinceId, string Address, DateTimeOffset CompletedAt)[]
                {
                    // Tháng 12/2026 (2026-12)
                    ("ORD-SEED-1201", "DT-XOAI-001", 60m, 0.05m, 45, "120 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh", new DateTimeOffset(2026, 12, 3, 9, 30, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1202", "DT-SEN-001", 45m, 0.05m, 45, "88 Lê Lợi, Quận 1, TP. Hồ Chí Minh", new DateTimeOffset(2026, 12, 5, 14, 15, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1203", "TN-CHE-001", 32m, 0.05m, 1, "24 Tràng Tiền, Hoàn Kiếm, Hà Nội", new DateTimeOffset(2026, 12, 7, 10, 0, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1204", "LD-CAFE-001", 28m, 0.05m, 33, "15 Bạch Đằng, Hải Châu, Đà Nẵng", new DateTimeOffset(2026, 12, 9, 16, 40, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1205", "DL-ROB-001", 26m, 0.06m, 45, "42 Võ Văn Tần, Quận 3, TP. Hồ Chí Minh", new DateTimeOffset(2026, 12, 11, 11, 20, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1206", "BG-VAI-001", 55m, 0.06m, 1, "56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội", new DateTimeOffset(2026, 12, 13, 8, 50, 0, TimeSpan.Zero)),

                    // Tháng 10-11/2026 (gộp vào 2026-Q4)
                    ("ORD-SEED-1101", "DT-XHL-002", 75m, 0.05m, 63, "19 Đại lộ Hòa Bình, Ninh Kiều, Cần Thơ", new DateTimeOffset(2026, 11, 14, 9, 10, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1102", "TN-TRA-002", 40m, 0.05m, 9, "72 Điện Biên Phủ, Hồng Bàng, Hải Phòng", new DateTimeOffset(2026, 11, 18, 13, 25, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1001", "LD-DAU-002", 42m, 0.06m, 45, "310 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh", new DateTimeOffset(2026, 10, 22, 15, 0, 0, TimeSpan.Zero)),
                    ("ORD-SEED-1002", "DL-MAC-002", 34m, 0.06m, 33, "90 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng", new DateTimeOffset(2026, 10, 27, 10, 45, 0, TimeSpan.Zero)),

                    // Quý II-III/2026 (gộp vào 2026-ALL)
                    ("ORD-SEED-0901", "DT-QUYT-002", 90m, 0.06m, 45, "12 Pasteur, Quận 1, TP. Hồ Chí Minh", new DateTimeOffset(2026, 9, 12, 11, 0, 0, TimeSpan.Zero)),
                    ("ORD-SEED-0801", "BG-CAM-002", 85m, 0.06m, 1, "108 Kim Mã, Ba Đình, Hà Nội", new DateTimeOffset(2026, 8, 19, 14, 30, 0, TimeSpan.Zero)),
                    ("ORD-SEED-0701", "TN-CHE-001", 48m, 0.05m, 1, "14 Phan Đình Phùng, Ba Đình, Hà Nội", new DateTimeOffset(2026, 7, 15, 9, 0, 0, TimeSpan.Zero)),
                    ("ORD-SEED-0601", "LD-CAFE-001", 36m, 0.05m, 45, "215 Nam Kỳ Khởi Nghĩa, Quận 3, TP. Hồ Chí Minh", new DateTimeOffset(2026, 6, 20, 16, 10, 0, TimeSpan.Zero)),
                };

                foreach (var spec in orderSpecs)
                {
                    if (!seededBatches.TryGetValue(spec.BatchCode, out var batch)) continue;
                    var item = OrderItem.Create(batch.Id, batch.ProductId, batch.CooperativeId, spec.Qty, batch.UnitPrice);
                    var createdAt = spec.CompletedAt.AddDays(-2);
                    var order = Order.Create(
                        spec.Code,
                        customer.Id,
                        spec.ShipProvinceId,
                        spec.Address,
                        35_000m,
                        spec.CommissionRate,
                        $"seed-idem-{spec.Code.ToLowerInvariant()}",
                        [item],
                        createdAt);
                    order.Confirm();
                    order.StartPacking();
                    order.Ship();
                    order.Complete(spec.CompletedAt);
                    db.Orders.Add(order);
                }

                await db.SaveChangesAsync(ct);
            }
        }

        // 9. Seed 3 bản ghi kiểm toán ban đầu nếu bảng audit_logs đang trống
        if (!await db.AuditLogs.AnyAsync(ct))
        {
            var firstCoop = await db.Cooperatives.AsNoTracking().FirstOrDefaultAsync(ct);
            var firstCert = await db.CooperativeCertifications.AsNoTracking().FirstOrDefaultAsync(ct);
            if (firstCoop is not null)
            {
                db.AuditLogs.Add(AuditLog.Create(
                    admin.Id,
                    "APPROVE_COOPERATIVE",
                    nameof(Cooperative),
                    firstCoop.Id.ToString(),
                    """{"Status":"Pending"}""",
                    $$"""{"Status":"Approved","CooperativeName":"{{firstCoop.Name}}"}""",
                    now.AddDays(-12)));
            }
            if (firstCert is not null)
            {
                db.AuditLogs.Add(AuditLog.Create(
                    staff.Id,
                    "APPROVE_CERTIFICATION",
                    nameof(CooperativeCertification),
                    firstCert.Id.ToString(),
                    """{"Status":"Pending"}""",
                    $$"""{"Status":"Approved","CertificateNumber":"{{firstCert.CertificateNumber}}"}""",
                    now.AddDays(-10)));
            }
            db.AuditLogs.Add(AuditLog.Create(
                admin.Id,
                "UPDATE_USER_ROLE",
                nameof(AppUser),
                staff.Id.ToString(),
                """{"Role":"Customer"}""",
                """{"Role":"Staff","DisplayName":"Nhân viên Kiểm định","Reason":"Phân công phụ trách thẩm định hồ sơ HTX & kiểm tra chất lượng lô nông sản."}""",
                now.AddDays(-14)));
            await db.SaveChangesAsync(ct);
        }
    }
    private static async Task<AppUser> EnsureUserAsync(UserManager<AppUser> userMgr, string email, string password, string displayName, string role)
    {
        var user = await userMgr.FindByEmailAsync(email);
        if (user is null)
        {
            user = new AppUser { UserName = email, Email = email, EmailConfirmed = true, DisplayName = displayName };
            var res = await userMgr.CreateAsync(user, password);
            if (!res.Succeeded)
            {
                throw new InvalidOperationException(string.Join("; ", res.Errors.Select(e => e.Description)));
            }
        }
        if (!await userMgr.IsInRoleAsync(user, role))
            await userMgr.AddToRoleAsync(user, role);
        return user;
    }
    private static IEnumerable<Province> GetAll63Provinces()
    {
        (int Id, int RegionId, string Code, string Name)[] data =
        [
            // Miền Bắc (1..25)
            (1,1,"HN","Hà Nội"),(2,1,"HG","Hà Giang"),(3,1,"BG","Bắc Giang"),(4,1,"BK","Bắc Kạn"),(5,1,"BN","Bắc Ninh"),
            (6,1,"CB","Cao Bằng"),(7,1,"DB","Điện Biên"),(8,1,"HD","Hải Dương"),(9,1,"HP","Hải Phòng"),(10,1,"HNA","Hà Nam"),
            (11,1,"HB","Hòa Bình"),(12,1,"HY","Hưng Yên"),(13,1,"LC","Lai Châu"),(14,1,"LS","Lạng Sơn"),(15,1,"LCA","Lào Cai"),
            (16,1,"ND","Nam Định"),(17,1,"NB","Ninh Bình"),(18,1,"PT","Phú Thọ"),(19,1,"QN","Quảng Ninh"),(20,1,"SL","Sơn La"),
            (21,1,"TB","Thái Bình"),(22,1,"TN","Thái Nguyên"),(23,1,"TQ","Tuyên Quang"),(24,1,"VP","Vĩnh Phúc"),(25,1,"YB","Yên Bái"),
            // Miền Trung & Tây Nguyên (26..44)
            (26,2,"TH","Thanh Hóa"),(27,2,"NA","Nghệ An"),(28,2,"HT","Hà Tĩnh"),(29,2,"QB","Quảng Bình"),(30,2,"QT","Quảng Trị"),
            (31,2,"DLK","Đắk Lắk"),(32,2,"TTH","Thừa Thiên Huế"),(33,2,"DN","Đà Nẵng"),(34,2,"QNA","Quảng Nam"),(35,2,"QNG","Quảng Ngãi"),
            (36,2,"LD","Lâm Đồng"),(37,2,"BD","Bình Định"),(38,2,"PY","Phú Yên"),(39,2,"KH","Khánh Hòa"),(40,2,"NT","Ninh Thuận"),
            (41,2,"BTH","Bình Thuận"),(42,2,"KT","Kon Tum"),(43,2,"GL","Gia Lai"),(44,2,"DNO","Đắk Nông"),
            // Miền Nam & ĐBSCL (45..63)
            (45,3,"HCM","TP. Hồ Chí Minh"),(46,3,"BP","Bình Phước"),(47,3,"BDG","Bình Dương"),(48,3,"DNA","Đồng Nai"),(49,3,"TNI","Tây Ninh"),
            (50,3,"BRVT","Bà Rịa - Vũng Tàu"),(51,3,"LA","Long An"),(52,3,"DT","Đồng Tháp"),(53,3,"TG","Tiền Giang"),(54,3,"AG","An Giang"),
            (55,3,"BT","Bến Tre"),(56,3,"VL","Vĩnh Long"),(57,3,"TV","Trà Vinh"),(58,3,"HG2","Hậu Giang"),(59,3,"KG","Kiên Giang"),
            (60,3,"ST","Sóc Trăng"),(61,3,"BL","Bạc Liêu"),(62,3,"CM","Cà Mau"),(63,3,"CT","Cần Thơ")
        ];
        return data.Select(p => Province.Create(p.Id, p.RegionId, p.Code, p.Name));
    }
}