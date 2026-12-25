# AgriTrace – Hệ thống Truy xuất Nguồn gốc & Kinh doanh Nông sản Đạt chuẩn 3 Miền Việt Nam

[![CI Build & Test](https://github.com/PhucThinhDev2006/DHCNTT24B-Nhom09/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/PhucThinhDev2006/DHCNTT24B-Nhom09/actions/workflows/ci.yml)
![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![React + TypeScript](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=black)

> **Học phần:** Phát triển phần mềm hướng đối tượng (`IN4211`) – HK1, Năm học 2026–2027  
> **Trường:** Đại học Đồng Tháp – Khoa Công nghệ và Kỹ thuật  
> **Giảng viên hướng dẫn:** ThS. Nguyễn Tuấn Kiệt  
> **Mã đề tài:** `ĐT08` (Mở rộng hướng giải pháp doanh nghiệp & thương mại nông sản chuẩn 3 miền Bắc – Trung – Nam)  
> **Lớp – Nhóm:** ĐHCNTT24B – Nhóm 09

---

## 1. Giới thiệu bài toán & Các quy tắc nghiệp vụ đặc thù

**AgriTrace** kết hợp hệ thống **truy xuất nguồn gốc nông sản theo lô** với **nền tảng kinh doanh nông sản đạt chuẩn chứng nhận 3 miền Việt Nam** (OCOP 3–5 sao, VietGAP, GlobalGAP, Hữu cơ). Mọi sản phẩm mở bán đều gắn trực tiếp với một lô thu hoạch (`HarvestBatch`) có nhật ký canh tác minh bạch và tem QR truy xuất công khai.

### Các bất biến nghiệp vụ & bảo mật cốt lõi
1. **Cách ly thuốc BVTV (Pre-Harvest Interval – PHI):** Lô hàng chỉ được chuyển trạng thái `Harvested` khi thời điểm thu hoạch đã qua số ngày cách ly của mọi nhật ký phun thuốc/phân bón hóa học (`HarvestDate >= Max(OccurredAt + QuarantineDays)`). Vi phạm trả về HTTP `422 Unprocessable Entity` (`ProblemDetails`).
2. **Nhật ký canh tác bất biến & Chuỗi băm SHA-256 (Hash Chain):** Nhật ký đã chốt (`IsLocked = true`) hoặc thuộc lô đã thu hoạch tuyệt đối không thể sửa/xóa (chặn ở cả tầng Domain lẫn PostgreSQL Trigger), mỗi bản ghi nối chuỗi `PreviousHash → CurrentHash` giúp người mua kiểm chứng dữ liệu chưa bị chỉnh sửa.
3. **Tem QR Truy xuất công khai có Chữ ký số (HMAC-SHA256):** Ký bằng `HMAC-SHA256`, xác thực an toàn bằng `CryptographicOperations.FixedTimeEquals`, kiểm tra hạn sử dụng lô hàng và trạng thái thu hồi (`Batch Recall`), tối ưu hiệu năng đọc bằng `MemoryCache`.
4. **Kinh doanh an toàn & Chống bán âm kho:** Chỉ mở bán lô đã thu hoạch còn hạn thuộc HTX có chứng nhận hợp lệ; chống xung đột tồn kho đồng thời bằng **PostgreSQL `xmin` Optimistic Concurrency** và chống tạo trùng đơn bằng **`Idempotency-Key`**.

---

## 2. Kiến trúc hệ thống & Công nghệ sử dụng

Hệ thống xây dựng theo **Clean Architecture (4 tầng)** + **Kiểm thử tự động**:

- **Backend:** `.NET 10`, ASP.NET Core Web API, EF Core (`Npgsql`), Dapper (truy vấn báo cáo doanh thu 3 miền), Serilog, Swagger/OpenAPI.
- **Database:** `PostgreSQL 16` (Fluent API `snake_case`, `JSONB`, `xmin` concurrency, `CHECK` constraints, Trigger khóa nhật ký).
- **Bảo mật:** ASP.NET Core Identity, **Argon2** Password Hasher, **JWT Access Token** + **Refresh Token Rotation**, RBAC 4 vai trò (`Customer`, `Cooperative`, `Staff`, `Admin`) + Authorization Policies, Rate Limiting.
- **Frontend:** `React + TypeScript + Vite`, `react-router-dom`, `lucide-react`, `qrcode.react`.
- **Kiểm thử & DevOps:** `xUnit`, `Moq`, `Coverlet`, `Docker` & `Docker Compose`, `GitHub Actions CI`.

### Cấu trúc thư mục dự án
```text
DHCNTT24B-Nhom09/
├── backend/
│   ├── AgriTrace.Domain/          # Rich Entities, Enums, Domain Exceptions, Repository Interfaces
│   ├── AgriTrace.Application/     # Auth/Use-Case Contracts, DTOs, Services
│   ├── AgriTrace.Infrastructure/  # PostgreSQL DbContext, Migrations + Trigger, DbSeeder, Argon2id, JWT
│   ├── AgriTrace.API/             # Controllers, GlobalExceptionHandler (ProblemDetails), Swagger JWT
│   ├── AgriTrace.Tests/           # 59 xUnit Tests (Domain, Repo, Auth, Coops, Trace, Commerce, Staff/Admin & HTTP Integration)
│   ├── AgriTrace.slnx
│   └── global.json                # Ghim SDK .NET 10
├── frontend/                      # React + TypeScript + Vite + ESLint
├── docs/                          # Đặc tả nghiệp vụ & tài liệu kiến trúc
├── .github/workflows/ci.yml       # GitHub Actions CI (Backend + Frontend)
├── docker-compose.yml             # PostgreSQL 16 (host port 5433) + healthcheck
├── .env.example                   # Mẫu biến môi trường
└── README.md
```

---

## 3. Hướng dẫn chạy hệ thống bằng Docker

### Yêu cầu môi trường
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (hỗ trợ `docker compose`)
- *(Tùy chọn khi chạy local)* `.NET 10 SDK`, `Node.js 20+`

### Các bước khởi chạy (Full-stack chỉ với 1 lệnh Docker)
```bash
# 1. Clone kho mã nguồn
git clone https://github.com/PhucThinhDev2006/DHCNTT24B-Nhom09.git
cd DHCNTT24B-Nhom09

# 2. Khởi chạy toàn bộ hệ thống (PostgreSQL 16 + .NET 10 API + React/Nginx)
docker compose up -d --build
docker compose ps
```

*(API tự động chạy `MigrateAsync` và `DbSeeder` nạp 3 miền, 63 tỉnh, 6 HTX, 15 sản phẩm & 4 tài khoản mẫu khi khởi động lần đầu.)*

### Đường dẫn truy cập sau khi khởi chạy
| Dịch vụ | Đường dẫn (URL) |
| :--- | :--- |
| **Giao diện Web (Frontend — Nginx)** | http://localhost:3001 |
| **Swagger UI (API Docs + JWT Authorize)** | http://localhost:8080/swagger |
| **Health Check API** | http://localhost:8080/healthz |
| **PostgreSQL 16 (Docker)** | `localhost:5433` (`db: agritrace`, `user: postgres`, `pass: secret`) |

---

## 4. Tài khoản mẫu cho từng vai trò

Dữ liệu mẫu (3 Miền, 63 Tỉnh/Thành, các HTX chuẩn 3 miền, lô nông sản mẫu và 4 tài khoản dưới đây) được tự động khởi tạo bởi `DbSeeder` khi hệ thống chạy lần đầu:

| Vai trò (Role) | Email đăng nhập | Mật khẩu mẫu | Mô tả quyền hạn |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@agritrace.vn` | `Admin@123456` | Quản trị hệ thống, cấu hình hoa hồng, quản lý Staff, thống kê doanh thu 3 miền |
| **Staff** | `staff@agritrace.vn` | `Staff@123456` | Thẩm định HTX & chứng nhận, xử lý báo cáo vi phạm, thu hồi lô khẩn cấp |
| **Cooperative** | `htx.dongthap@agritrace.vn` | `Coop@123456` | Quản lý sản phẩm, ghi/chốt nhật ký canh tác, thu hoạch, phát hành QR, xử lý đơn |
| **Customer** | `customer@agritrace.vn` | `Customer@123456` | Tìm kiếm nông sản 3 miền, đặt hàng theo lô, quét QR, đánh giá sản phẩm |

*(Khách vãng lai `Guest` có thể gọi trực tiếp API `GET /api/trace/{token}` hoặc trang `/trace/:token` mà không cần đăng nhập.)*

---

## 5. Cách chạy kiểm thử (Unit Test, Integration Test & Coverage)

```bash
# Chạy toàn bộ bộ kiểm thử (.NET) — 59/59 passed (53 Unit/Service + 6 HTTP Integration Tests)
dotnet test backend/AgriTrace.slnx --verbosity normal

# Chạy kiểm thử và thu thập báo cáo độ bao phủ (Code Coverage - Coverlet)
dotnet test backend/AgriTrace.slnx --collect:"XPlat Code Coverage"

# Kiểm tra lint & build Frontend (TypeScript + Vite)
cd frontend && npm ci && npm run lint && npm run build
```

---

## 6. Tiến độ triển khai theo 10 Nhánh Git

- [x] **Nhánh 1** (`chore/project-skeleton`): Khung Clean Architecture `.NET 10`, Docker PostgreSQL 16, Frontend Vite, CI & Đặc tả
- [x] **Nhánh 2** (`feat/domain-model`): 7 Enums, 4 Exceptions, 15 Rich Entities (PHI, Hash Chain, State Machine), 6 Interfaces & 18 Domain Tests
- [x] **Nhánh 3** (`feat/database-efcore`): PostgreSQL 16, Fluent API, `xmin`, Trigger khóa `farming_logs`, `DbSeeder` 63 tỉnh & 4 Repository Tests
- [x] **Nhánh 4** (`feat/auth-security`): Identity + Argon2id, JWT + Refresh Rotation/Reuse Detection, 4 vai trò + 6 Policies, ProblemDetails, Serilog, Swagger JWT & 6 Auth Tests
- [x] **Nhánh 5** (`feat/cooperatives-certifications`): API 3 miền/63 tỉnh, Hồ sơ HTX, Nộp & Duyệt chứng nhận + `AuditLog` (6 Tests)
- [x] **Nhánh 6** (`feat/traceability-qr-api`): API Sản phẩm/Lô, Nhật ký + SHA-256 Hash Chain, Thu hoạch PHI, Tem QR HMAC-SHA256 + `MemoryCache` (7 Tests)
- [x] **Nhánh 7** (`feat/commerce-orders-api`): API Catalog 3 miền, Strategy phí ship/hoa hồng, Đặt hàng chống âm kho (`xmin`, `Idempotency-Key`), `Verified Review` & `ExpirationCleanupWorker` (7 Tests)
- [x] **Nhánh 8** (`feat/staff-recall-admin-reports`): Luồng `Staff` (Moderation, `Batch Recall`), `Admin` (`AuditLog`, Hoa hồng động, Báo cáo doanh thu 3 miền Dapper) & 5 Tests
- [x] **Nhánh 9** (`feat/frontend-react`): Giao diện React 19 + TS 18 màn hình cho Khách, `/trace/:token`, `/cooperative`, `/staff`, `/admin` & Upload ảnh
- [x] **Nhánh 10** (`chore/testing-docker-deploy`): 6 HTTP Integration Tests (`WebApplicationFactory`), Coverlet Coverage, Multi-stage Docker full-stack & Hoàn thiện CI/README

---

## 7. Quy trình làm việc nhóm & Bảng phân công thành viên

Nhóm áp dụng quy trình **GitHub Flow**: mỗi nhiệm vụ được thực hiện trên một nhánh độc lập (`chore/*`, `feat/*`), viết kiểm thử đầy đủ, mở **Pull Request** để review và vượt qua **GitHub Actions CI** trước khi merge vào `main`.

| STT | MSSV | Họ và tên | Vai trò | Nhiệm vụ & Nhánh phụ trách chính |
| :---: | :---: | :--- | :---: | :--- |
| 1 | `0024417329` | **Nguyễn Huỳnh Phúc Thịnh** | Nhóm trưởng | • `chore/project-skeleton`: Khởi tạo Repo, cấu trúc Clean Architecture, Docker Compose PostgreSQL, khung Frontend, GitHub Actions CI<br>• `feat/database-efcore`: PostgreSQL, EF Core, Migration, `xmin`, Trigger khóa log, `DbSeeder`<br>• `feat/auth-security`: Identity, Argon2, JWT + Refresh Token Rotation, RBAC 4 vai trò, Rate Limiter<br>• `feat/commerce-orders-api`: API Kinh doanh, Đặt hàng chống âm kho, `Idempotency-Key`, Review, Background Worker<br>• Phối hợp `chore/testing-docker-deploy` |
| 2 | `0024417763` | **Nguyễn Diệp Phát** | Thành viên | • `feat/domain-model`: Tầng Domain (Rich Entities, Bất biến PHI, Hash Chain, State Machine, Unit Tests Domain)<br>• `feat/cooperatives-certifications`: API Vùng miền (3 miền – 63 tỉnh), Hồ sơ HTX, Nộp & Duyệt chứng nhận, chống IDOR<br>• Phối hợp `chore/testing-docker-deploy` (Integration Tests phần phụ trách) |
| 3 | `0024417853` | **Nguyễn Thành Lộc** | Thành viên | • `feat/staff-recall-admin-reports`: Luồng `Staff` (Moderation, `Batch Recall`), Luồng `Admin` (Quản lý tài khoản, `AuditLog`, Thống kê doanh thu 3 miền bằng Dapper & đối soát HTX)<br>• Phối hợp `chore/testing-docker-deploy` (Integration Tests phần phụ trách, Coverage & Docker) |
| 4 | `0024419329` | **Đặng Hiếu** | Thành viên | • `feat/traceability-qr-api`: API Sản phẩm & Lô canh tác, Nhật ký canh tác + Hash Chain, Chốt log, Thu hoạch kiểm tra PHI, `QrTokenService` (HMAC-SHA256), API tra cứu công khai + Cache<br>• `feat/frontend-react`: Giao diện React + TypeScript cho cả 4 vai trò và trang tra cứu QR `/trace/:token`<br>• Phối hợp `chore/testing-docker-deploy` (Docker Frontend Nginx & kiểm thử) |

---

## Credits & Attribution

- Mascot sprites (Mayreel) are assets extracted from the *Guardian Tales* game data (© Kong Studios). Used for non-commercial educational purposes only; this project is not affiliated with or endorsed by Kong Studios.
