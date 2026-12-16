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

            // 15 sản phẩm đặc sản 3 miền
            var productSpecs = new (int CoopIdx, string Cat, string Name, string Unit, decimal Price, string Code)[]
            {
                (0, "Trái cây", "Vải thiều Lục Ngạn VietGAP", "kg", 65_000m, "BG-VAI-001"),
                (0, "Trái cây", "Cam đường Canh Bắc Giang", "kg", 55_000m, "BG-CAM-002"),
                (1, "Trà & Đồ uống", "Chè nõn tôm Tân Cương OCOP 5 sao", "hộp 500g", 280_000m, "TN-CHE-001"),
                (1, "Trà & Đồ uống", "Trà móc câu Hữu cơ Thái Nguyên", "hộp 500g", 190_000m, "TN-TRA-002"),
                (1, "Đặc sản khô", "Miến dong Việt Cường OCOP 4 sao", "kg", 95_000m, "TN-MIEN-003"),
                (2, "Cà phê", "Cà phê Arabica Cầu Đất GlobalGAP", "kg", 320_000m, "LD-CAFE-001"),
                (2, "Trái cây", "Dâu tây Nhật Đà Lạt VietGAP", "hộp 500g", 160_000m, "LD-DAU-002"),
                (2, "Rau củ", "Atiso đỏ sấy khô Đà Lạt", "hộp 300g", 120_000m, "LD-ATI-003"),
                (3, "Cà phê", "Cà phê Robusta Honey Buôn Ma Thuột", "kg", 210_000m, "DL-ROB-001"),
                (3, "Hạt dinh dưỡng", "Hạt Macca Đắk Lắk OCOP 4 sao", "hộp 500g", 175_000m, "DL-MAC-002"),
                (4, "Trái cây", "Xoài Cát Chu Cao Lãnh GlobalGAP", "kg", 75_000m, "DT-XOAI-001"),
                (4, "Trái cây", "Xoài Cát Hòa Lộc Mỹ Xương", "kg", 98_000m, "DT-XHL-002"),
                (4, "Đặc sản khô", "Xoài sấy dẻo Cao Lãnh OCOP 4 sao", "gói 250g", 85_000m, "DT-XSD-003"),
                (5, "Đặc sản Sen", "Hạt sen sấy Tháp Mười OCOP 5 sao", "hộp 250g", 110_000m, "DT-SEN-001"),
                (5, "Trái cây", "Quýt hồng Lai Vung VietGAP", "kg", 82_000m, "DT-QUYT-002")
            };
            foreach (var s in productSpecs)
            {
                var coop = coops[s.CoopIdx];
                var product = Product.Create(
                    coop.Id, s.Cat, s.Name, $"Đặc sản đạt chuẩn từ {coop.Name}",
                    s.Unit, s.Price, """{"origin":"Vietnam","standard":"Certified"}""", now);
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