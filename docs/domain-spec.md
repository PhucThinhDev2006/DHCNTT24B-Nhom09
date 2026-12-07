# TÀI LIỆU ĐẶC TẢ NGHIỆP VỤ & KIẾN TRÚC HỆ THỐNG (DOMAIN SPECIFICATION)

**Dự án:** AgriTrace – Hệ thống Truy xuất Nguồn gốc và Kinh doanh Nông sản Đạt chuẩn Chứng nhận 3 Miền Việt Nam  
**Học phần:** Phát triển phần mềm hướng đối tượng (`IN4211`) – HK1, Năm học 2026–2027  
**Đơn vị:** Trường Đại học Đồng Tháp – Khoa Công nghệ và Kỹ thuật  
**Giảng viên hướng dẫn:** ThS. Nguyễn Tuấn Kiệt  
**Mã đề tài:** `ĐT08` (Mở rộng theo hướng giải pháp doanh nghiệp & hiệu năng cao)  
**Lớp – Nhóm:** ĐHCNTT24B – Nhóm 09  

---

## 1. Tổng quan Bài toán và Mục tiêu

### 1.1. Bối cảnh và định vị đề tài
Từ đề tài gốc **ĐT08 – AgriTrace (Truy xuất nguồn gốc nông sản)** với yêu cầu cốt lõi: *"Xây dựng hệ thống cho hợp tác xã ghi nhật ký canh tác và người mua tra cứu nguồn gốc lô hàng; lô hàng chỉ được thu hoạch khi đã qua thời gian cách ly thuốc; nhật ký đã chốt không được sửa; mỗi lô có tem QR tra cứu công khai"*, nhóm đề xuất nâng cấp thành một **mô hình thương mại nông sản truy xuất khép kín (End-to-End Traceable Commerce)** phục vụ nông sản đạt chuẩn chứng nhận (OCOP 3–5 sao, VietGAP, GlobalGAP, Hữu cơ) của **3 miền Bắc – Trung – Nam Việt Nam**, lấy đặc sản Đồng Tháp (Xoài Cao Lãnh, Sen Tháp Mười, Quýt hồng Lai Vung…) làm điểm nhấn bản địa.

**Nguyên tắc cốt lõi:** Trên hệ thống không tồn tại sản phẩm "vô danh". Mọi đơn vị nông sản mở bán cho khách hàng đều phải gắn trực tiếp với một **Lô thu hoạch (`HarvestBatch`)** thuộc một **Hợp tác xã (`Cooperative`)** đã được thẩm định, sở hữu chứng nhận còn hiệu lực, đã ghi nhật ký canh tác minh bạch, đã vượt qua thời gian cách ly thuốc BVTV, đã chốt nhật ký bất biến và được phát hành tem QR có chữ ký số.

### 1.2. Mục tiêu kép (Học thuật & Thực tế doanh nghiệp)
- **Mục tiêu học thuật (IN4211):** Áp dụng triệt để lập trình hướng đối tượng (Rich Domain Model, Encapsulation, Invariants), nguyên lý SOLID, Design Patterns (State, Strategy, Repository, Unit of Work, Factory), kiến trúc Clean Architecture 4 tầng trên nền `.NET 10`, PostgreSQL 16, bảo mật chuẩn (Argon2, JWT + Refresh Token Rotation, RBAC + Claims, HMAC-SHA256 QR), kiểm thử tự động (Unit + Integration Test, Coverage > 80%), Docker Compose và GitHub Actions CI.
- **Mục tiêu thực tế & hiệu năng doanh nghiệp:** Giải quyết bài toán minh bạch dữ liệu nông nghiệp bằng chuỗi băm SHA-256 (`Hash Chain`), xử lý rủi ro ATTP bằng thu hồi lô khẩn cấp (`Batch Recall`), chống bán vượt tồn kho đồng thời bằng `xmin` Optimistic Concurrency, chống trùng đơn bằng `Idempotency-Key`, và tối ưu luồng đọc siêu nhiều cho API quét QR bằng `MemoryCache`.

---

## 2. Phân tích Vai trò (Actors) và Ma trận Phân quyền (RBAC + Claims)

Hệ thống phân rạch ròi **4 vai trò có tài khoản** (lưu trong ASP.NET Core Identity & JWT claim `role`) cùng **1 đối tượng công khai (`Guest`)**:

| Vai trò (Role) | Tên tiếng Việt | Quyền hạn & Trách nhiệm chính |
| :--- | :--- | :--- |
| **`Guest`** *(AllowAnonymous)* | Khách vãng lai | Quét tem QR công khai (`GET /api/trace/{token}`) để xem hành trình lô hàng; duyệt danh mục nông sản 3 miền, lọc theo tỉnh/HTX/chứng nhận. |
| **`Customer`** | Khách hàng (User) | Đăng ký/đăng nhập; tìm kiếm & đặt mua nông sản gắn lô hàng; theo dõi/hủy đơn; quét QR kiểm chứng lô đã nhận; gửi đánh giá xác thực (`Verified Review`) sau khi đơn `Completed`; báo cáo vi phạm. |
| **`Cooperative`** | Hợp tác xã / Nhà vườn (Moderator) | Quản lý hồ sơ HTX & nộp hồ sơ chứng nhận (OCOP/VietGAP/GlobalGAP/Hữu cơ); tạo sản phẩm & lô canh tác; ghi & chốt nhật ký canh tác; thu hoạch lô (khi qua thời gian cách ly); phát hành/in tem QR; mở bán sản lượng; xác nhận/đóng gói/giao đơn thuộc HTX; xem doanh thu riêng của HTX. |
| **`Staff`** | Nhân viên vận hành & Kiểm định | Thẩm định & phê duyệt/từ chối hồ sơ HTX và chứng nhận kèm ngày hết hạn; kiểm duyệt sản phẩm; xử lý báo cáo vi phạm (`ViolationReport`); kích hoạt **Thu hồi lô hàng khẩn cấp (`Batch Recall`)**. |
| **`Admin`** | Quản trị viên hệ thống | Quản lý tài khoản, cấp/thu hồi quyền `Staff`, khóa tài khoản vi phạm; cấu hình danh mục vùng miền, chứng nhận, tỷ lệ hoa hồng nền tảng (`%`); thống kê doanh thu toàn hệ thống (GMV, hoa hồng, doanh thu theo 3 miền/63 tỉnh/HTX/chứng nhận); đối soát công nợ HTX; tra cứu `AuditLog`. |

### Authorization Policies theo Claims (`AppClaims`)
- `cert.verify`: Cấp cho `Staff`, `Admin` — phê duyệt/từ chối hồ sơ HTX và chứng nhận.
- `batch.recall`: Cấp cho `Staff`, `Admin` — phát lệnh thu hồi lô hàng khẩn cấp.
- `qr.issue`: Cấp cho `Cooperative` (đã được xác minh) — phát hành tem QR cho lô đã thu hoạch.
- `revenue.export`: Cấp cho `Admin` — xem và xuất báo cáo doanh thu, đối soát toàn sàn.

---

## 3. Hệ thống hóa Toàn bộ Chức năng

### 3.1. Nhóm chức năng Chính (Core Business)
1. **Quản lý Địa lý 3 miền, Hợp tác xã & Chứng nhận:** Danh mục 3 miền (Bắc – Trung – Nam) và 63 tỉnh/thành; đăng ký/cập nhật hồ sơ HTX; nộp và thẩm định chứng nhận có thời hạn.
2. **Quản lý Canh tác, Nhật ký & Lô thu hoạch:** Tạo sản phẩm, khởi tạo lô canh tác (`Growing`), ghi nhật ký từng công đoạn (bắt buộc khai báo `QuarantineDays` khi dùng thuốc/phân bón hóa học), chốt nhật ký (`Lock`), thu hoạch (`Harvest`) và phát hành tem QR.
3. **Kinh doanh & Quản lý Đơn hàng gắn Lô hàng:** Tìm kiếm/lọc đa tiêu chí theo 3 miền/tỉnh/HTX/chứng nhận; đặt hàng trừ tồn kho trực tiếp trên `HarvestBatch.AvailableQuantity`; tính phí vận chuyển nội miền/liên miền; theo dõi vòng đời đơn hàng (`Pending → Confirmed → Packing → Shipping → Completed / Cancelled`).
4. **Quản trị & Thống kê Doanh thu:** Thống kê GMV, doanh thu hoa hồng nền tảng, doanh thu theo 3 miền/63 tỉnh/HTX/loại chứng nhận và đối soát thanh toán cho HTX bằng truy vấn SQL/Dapper tối ưu.

### 3.2. Nhóm chức năng Đặc thù (Domain Invariants & Security)
1. **Bất biến Thời gian cách ly thuốc BVTV (Pre-Harvest Interval – PHI):**
   - Công thức: `SafeHarvestDate = Max(Log.OccurredAt + Log.QuarantineDays)` trên toàn bộ nhật ký của lô.
   - Khi thu hoạch, nếu `HarvestDate < SafeHarvestDate`, tầng Domain ném `BusinessRuleException` (HTTP `422 Unprocessable Entity` chuẩn RFC 7807/9457 `ProblemDetails`, ghi rõ số ngày cách ly còn thiếu).
2. **Tính bất biến của Nhật ký đã chốt & Chuỗi băm SHA-256 (Immutable Log + Hash Chain):**
   - Nhật ký sau khi chốt (`IsLocked = true`) hoặc thuộc lô đã `Harvested` tuyệt đối không thể sửa hoặc xóa — bảo vệ 2 lớp (Domain Guard + PostgreSQL Trigger).
   - Mỗi bản ghi lưu `PreviousHash` và `CurrentHash = SHA256(PreviousHash | BatchId | SequenceNo | ActivityType | MaterialName | QuarantineDays | OccurredAt)`. Khi quét QR, hệ thống tự động xác minh toàn vẹn chuỗi (`IsTamperFree`).
3. **Tem QR Truy xuất công khai có Chữ ký số (Signed QR Token):**
   - Định dạng payload: `base64url(json{batchId, batchCode, issuedAt, expiresAt}) + "." + base64url(HMAC-SHA256)`.
   - Xác thực chữ ký bằng `CryptographicOperations.FixedTimeEquals` (chống Timing Attack); kiểm tra hạn sử dụng lô hàng (`ExpiresAt`) và trạng thái thu hồi (`IsRevoked`).
4. **Ràng buộc Chứng nhận & Chống bán vượt tồn kho đồng thời (Anti-Overselling):**
   - Cấm mở bán/đặt hàng từ lô chưa thu hoạch, lô hết hạn, lô bị thu hồi hoặc HTX hết hạn chứng nhận.
   - Sử dụng **PostgreSQL `xmin` Optimistic Concurrency** kết hợp **Atomic Conditional Update** khi trừ tồn kho; hỗ trợ header **`Idempotency-Key`** chống tạo trùng đơn hàng.

### 3.3. Nhóm chức năng Phụ & Mở rộng
- Xác thực & Bảo mật chuẩn: Argon2 + Salt 16 byte, JWT Access Token + Refresh Token Rotation/Revoke, Rate Limiter (`429`), CORS, Serilog structured logging.
- **Thu hồi lô hàng khẩn cấp (`Batch Recall`):** Lập tức ngừng bán tồn kho còn lại, hủy cache QR, bật cảnh báo đỏ trên trang tra cứu công khai và liệt kê danh sách đơn hàng bị ảnh hưởng.
- **Đánh giá xác thực (`Verified Review`):** Chỉ `Customer` sở hữu đơn `Completed` mới được đánh giá 1 lần cho mỗi `OrderItem`.
- **Background Worker (`IHostedService`):** Định kỳ hoàn kho đơn quá hạn chưa thanh toán và tự động chuyển trạng thái `Expired` cho chứng nhận/lô hàng hết hạn.

---

## 4. Quy ước Đặt tên & Thiết kế Tầng Domain (100% Tiếng Anh)

Toàn bộ tên lớp, phương thức, thuộc tính, bảng, cột CSDL và ca kiểm thử sử dụng **100% tiếng Anh** (không dùng tiếng Việt không dấu).

### 4.1. Enums cốt lõi
- `RegionCode`: `North`, `Central`, `South`
- `CertificationType`: `Ocop3`, `Ocop4`, `Ocop5`, `VietGap`, `GlobalGap`, `Organic`
- `VerificationStatus`: `Pending`, `Approved`, `Rejected`, `Expired`
- `BatchStatus`: `Growing`, `Harvested`, `SoldOut`, `Expired`, `Recalled`
- `LogActivityType`: `Seeding`, `Fertilizing`, `PesticideApplication`, `Irrigation`, `Inspection`, `HarvestPrep`
- `OrderStatus`: `Pending`, `Confirmed`, `Packing`, `Shipping`, `Completed`, `Cancelled`
- `ReportStatus`: `Open`, `Resolved`, `Dismissed`

### 4.2. Design Patterns áp dụng
- **Rich Domain Model & Factory Method:** Entity dùng `private set`, `private constructor` và phương thức `Create(...)` để luôn đảm bảo trạng thái hợp lệ khi khởi tạo.
- **State Machine:** Kiểm soát chặt chẽ chuyển trạng thái hợp lệ cho `HarvestBatch` và `Order`.
- **Strategy Pattern:** Tính phí vận chuyển (`IShippingFeeStrategy`: nội miền vs liên miền Bắc–Trung–Nam) và tỷ lệ hoa hồng nền tảng theo hạng chứng nhận.
- **Repository & Unit of Work:** Cô lập tầng truy cập dữ liệu và đảm bảo giao dịch nguyên tử (ACID) khi đặt hàng.

---

## 5. Thiết kế Cơ sở dữ liệu PostgreSQL 16

Kế thừa `IdentityDbContext<AppUser, AppRole, Guid>`, đặt tên bảng và cột theo chuẩn `snake_case`, gồm **15 bảng nghiệp vụ chính** chia thành 5 phân hệ:

1. **Danh tính & Bảo mật:** `AspNetUsers`, `AspNetRoles`, `AspNetUserRoles`, `AspNetUserClaims`, `refresh_tokens`.
2. **Vùng miền, HTX & Chứng nhận:** `regions`, `provinces`, `cooperatives`, `certifications`, `cooperative_certifications`.
3. **Truy xuất nguồn gốc (Core ĐT08):** `products`, `harvest_batches`, `farming_logs`, `qr_stamps`, `qr_scan_logs`.
4. **Thương mại & Doanh thu:** `orders`, `order_items`, `reviews`, `violation_reports`.
5. **Kiểm toán:** `audit_logs`.

### Kỹ thuật PostgreSQL nâng cao & Hiệu năng
- **Optimistic Concurrency:** Cấu hình cột hệ thống `xmin` (`IsRowVersion()`) trên `harvest_batches`.
- **Phòng thủ chiều sâu (Defense in Depth):**
  - Ràng buộc `CHECK`: `available_quantity >= 0`, `initial_quantity > 0`, `quarantine_days >= 0`, `rating BETWEEN 1 AND 5`.
  - **PostgreSQL Trigger** trên `farming_logs`: từ chối mọi lệnh `UPDATE`/`DELETE` khi `is_locked = true`.
- **Chiến lược Indexing:**
  - `UNIQUE INDEX`: `harvest_batches(batch_code)`, `qr_stamps(token_hash)`, `orders(idempotency_key)`, `farming_logs(batch_id, sequence_no)`, `reviews(order_item_id)`.
  - `COMPOSITE INDEX`: `orders(status, completed_at)`, `order_items(cooperative_id, order_id)` phục vụ báo cáo Dapper.
  - `PARTIAL INDEX`: `harvest_batches(product_id) WHERE status = 'Harvested' AND available_quantity > 0`.
- **Cột `JSONB`:** Lưu metadata mở rộng vùng trồng/dinh dưỡng trên `harvest_batches`/`products` và dữ liệu thay đổi trên `audit_logs`.
- **Caching luồng đọc QR:** Áp dụng `IMemoryCache` cho `GET /api/trace/{token}` và tự động xóa cache khi `Batch Recall`.

---

## 6. Kiến trúc Clean Architecture 4 Tầng

```text
AgriTrace.Domain          (Không phụ thuộc thư viện hạ tầng nào)
       ▲
AgriTrace.Application     (Use Cases, DTOs, Validators, Interfaces)
       ▲
AgriTrace.Infrastructure  (PostgreSQL EF Core, Dapper, Argon2, JWT, HMAC QR, Seeder)
       ▲
AgriTrace.API             (Controllers mỏng, ProblemDetails Middleware, Swagger, Rate Limit)
```

---

## 7. Kế hoạch Triển khai 10 Nhánh Git & Phân công Nhóm 09

Nhóm áp dụng quy trình **GitHub Flow** với **Atomic Commits** theo từng đầu việc (`1.1` → `10.6`), mở 1 Pull Request cho mỗi nhánh và merge bằng `Create a merge commit` sau khi CI xanh và có Approve:

| STT | Nhánh Git | Nhiệm vụ chính | Thành viên phụ trách |
| :---: | :--- | :--- | :--- |
| 1 | `chore/project-skeleton` | Khởi tạo Repo, Clean Architecture, Docker PostgreSQL, Frontend Vite, CI & Spec | Nguyễn Huỳnh Phúc Thịnh (Nhóm trưởng) |
| 2 | `feat/domain-model` | Lõi nghiệp vụ Domain (Entities, PHI, Hash Chain, State Machine, Unit Tests) | Nguyễn Diệp Phát |
| 3 | `feat/database-efcore` | PostgreSQL 16, EF Core, Migration, `xmin`, Trigger khóa log, `DbSeeder` | Nguyễn Huỳnh Phúc Thịnh (Nhóm trưởng) |
| 4 | `feat/auth-security` | Identity, Argon2, JWT + Refresh Token Rotation, RBAC 4 vai trò, Rate Limit | Nguyễn Huỳnh Phúc Thịnh (Nhóm trưởng) |
| 5 | `feat/cooperatives-certifications` | API 3 Miền/63 Tỉnh, Hồ sơ HTX, Nộp & Thẩm định Chứng nhận, chống IDOR | Nguyễn Diệp Phát |
| 6 | `feat/traceability-qr-api` | API Sản phẩm/Lô, Nhật ký + Hash Chain, Thu hoạch PHI, Tem QR HMAC + Cache | Đặng Hiếu |
| 7 | `feat/commerce-orders-api` | API Lọc 3 miền, Đặt hàng chống âm kho (`xmin` + `Idempotency-Key`), Review, Worker | Nguyễn Huỳnh Phúc Thịnh (Nhóm trưởng) |
| 8 | `feat/staff-recall-admin-reports` | Luồng `Staff` (`Batch Recall`, Moderation), Luồng `Admin` (Dapper Doanh thu 3 miền, `AuditLog`) | Nguyễn Thành Lộc |
| 9 | `feat/frontend-react` | Giao diện React + TS cho Khách, `/trace/:token`, `/cooperative`, `/staff`, `/admin` | Đặng Hiếu |
| 10 | `chore/testing-docker-deploy` | Integration Test, Coverlet > 80%, Docker full-stack, hoàn thiện hồ sơ nộp bài | Cả nhóm |
