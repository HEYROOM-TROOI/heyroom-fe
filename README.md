<div align="center">

# 🏠 heyroom-fe — Frontend HeyRoom (Trọ ơi!)

**Ứng dụng web: trang tìm phòng công khai và không gian làm việc cho admin, chủ trọ, nhân viên, người thuê**

![Next.js](https://img.shields.io/badge/Next.js-16-000000)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

</div>

> ℹ️ Nhánh `main` chỉ chứa trang giới thiệu. **Mã nguồn frontend nằm ở nhánh [`develop`](https://github.com/HEYROOM-TROOI/heyroom-fe/tree/develop).**

## 📌 Giới thiệu

**HeyRoom — Trọ ơi!** là nền tảng **tìm phòng trọ và quản lý, vận hành nhà cho thuê** cho thị trường Việt Nam, định hướng ứng dụng **LLM với kiến trúc Tool Calling**, **OCR chỉ số công tơ điện** và **giám sát IoT thời gian thực**.

Hiện nay việc thuê và quản lý nhà trọ thường rời rạc: tin rao trên mạng xã hội, gọi điện, hợp đồng giấy, bảng tính và ảnh chụp chuyển khoản. HeyRoom nối toàn bộ chuỗi đó vào một hệ thống — **từ lúc tìm phòng đến khi kết thúc hợp đồng**:

```
Khách tìm phòng công khai → đăng nhập, gửi yêu cầu thuê → Chủ trọ duyệt, lập hồ sơ người ở / mời người thuê
→ lập hợp đồng → hai bên ký (ký điện tử trong app hoặc ký giấy + scan PDF) → kích hoạt, nhận phòng
→ Chủ trọ lập hoá đơn tháng → Người thuê báo đã chuyển khoản → Chủ trọ xác nhận thanh toán
```

> Đồ án tốt nghiệp — **Đại học Công nghệ Đồng Nai (DNTU)** · Tổ chức GitHub: [HEYROOM-TROOI](https://github.com/HEYROOM-TROOI)

## 🗂 Hệ sinh thái repository

HeyRoom là dự án **multi-repo**, mỗi repo một trách nhiệm:

| Repository | Vai trò | Công nghệ chính |
|:--|:--|:--|
| [`heyroom-be`](https://github.com/HEYROOM-TROOI/heyroom-be) | REST API, nghiệp vụ, phân quyền, worker, scheduler | Node.js 20 + TypeScript, Express, Sequelize, PostgreSQL, Redis, MinIO |
| [`heyroom-fe`](https://github.com/HEYROOM-TROOI/heyroom-fe) | Web công khai + không gian làm việc theo vai trò | Next.js 16, React 19, Tailwind 4, shadcn/ui, TanStack Query |
| [`heyroom-workspace`](https://github.com/HEYROOM-TROOI/heyroom-workspace) | Tài liệu sản phẩm, domain, kiến trúc, ADR, kế hoạch, evidence UAT, hạ tầng mẫu | Markdown, Docker Compose |
| [`heyroom-iot-firmware`](https://github.com/HEYROOM-TROOI/heyroom-iot-firmware) | Firmware đo điện năng gửi telemetry qua MQTT | ESP32 + PZEM-004T, PlatformIO, C++ |
| [`heyroom-mobile`](https://github.com/HEYROOM-TROOI/heyroom-mobile) | Ứng dụng di động | React Native CLI (Android/iOS) |

## 👥 Đối tượng sử dụng

Hệ thống có 4 vai trò cố định — `admin`, `owner`, `staff`, `tenant` — cùng khách vãng lai chưa đăng nhập.

| Người dùng | HeyRoom cung cấp |
|:--|:--|
| **Khách** | Tìm phòng, xem tin đăng, bản đồ, blog, trợ lý AI tìm phòng — không cần đăng nhập |
| **Chủ trọ** (Owner) | Quản lý khu trọ → toà → phòng, tin đăng, yêu cầu thuê, quy trình cho thuê, người ở, hợp đồng, hoá đơn, thanh toán, thông báo, bài viết |
| **Nhân viên** (Staff) | Hỗ trợ chủ trọ trong phạm vi khu trọ/toà được giao |
| **Người thuê** (Tenant) | Hợp đồng của tôi, ký hợp đồng, hoá đơn, báo chuyển khoản, thông báo, thông tin pháp lý (quét CCCD) |
| **Quản trị** (Admin) | Duyệt đăng ký chủ trọ, kiểm duyệt bài viết, audit log, cài đặt SEO/website và hệ thống |

## 🏗 Kiến trúc tổng thể

```mermaid
flowchart LR
  subgraph Clients
    W[Trình duyệt<br/>Khách / Tenant / Owner / Staff / Admin]
    M[Mobile React Native]
    E[ESP32 + PZEM-004T]
  end
  W -->|HTTPS, cookie HttpOnly + CSRF| FE[heyroom-fe<br/>Next.js 16]
  FE -->|REST /api/v1<br/>client sinh bằng Orval| BE[heyroom-be<br/>Express + TypeScript]
  M -.->|Bearer token| BE
  E -->|MQTT telemetry| MQ[(MQTT broker)]
  MQ -.->|kế hoạch: consumer IoT| BE
  BE --> PG[(PostgreSQL)]
  BE --> RD[(Redis<br/>cache, rate-limit)]
  BE --> S3[(MinIO / S3<br/>file, ảnh, hợp đồng)]
  BE --> NW[Notification worker<br/>+ OneSignal push]
  BE --> LLM[LLM chuẩn OpenAI<br/>Tool Calling]
  BE --> SMTP[SMTP email]
  FE --> MAP[TrackAsia map]
```

- **Backend** theo lớp: `controllers/api/v1/**` (route tự động theo cây thư mục) → `services/<domain>` (nghiệp vụ, transaction) → `providers/*Provider.ts` (truy vấn) → `models/*` (Sequelize). Contract **Zod** sinh **OpenAPI**, frontend sinh client bằng **Orval** từ đó.
- **Bảo mật:** JWT trong cookie HttpOnly (web) hoặc Bearer (mobile), CSRF, RBAC 4 vai trò kèm phạm vi `PROPERTY`/`BUILDING`, rate limit, audit log.
- **Thay đổi CSDL** chỉ qua file migration SQL đánh số tăng dần (append-only).

## 🧰 Công nghệ

| Lớp | Công nghệ |
|:--|:--|
| Backend | Node.js 20, TypeScript, Express + express-automatic-routes, Sequelize, Zod v4 + zod-to-openapi, BullMQ, node-schedule |
| CSDL & hạ tầng | PostgreSQL, Redis, MinIO (S3-compatible), Docker Compose, Cloudflare Tunnel |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui + Radix, TanStack Query v5, React Hook Form v7, Zustand v5, next-intl (vi/en), Recharts |
| Tích hợp | TrackAsia (bản đồ, địa chỉ), AddressKit (đơn vị hành chính 2 cấp), OneSignal (push), SMTP, LLM chuẩn OpenAI (tool calling) |
| IoT | ESP32, PZEM-004T v3, MQTT (Mosquitto), PlatformIO |
| Mobile | React Native CLI |

## 📐 Nguyên tắc nghiệp vụ cốt lõi

- **Phòng (Room) là đơn vị cho thuê.** Tình trạng trống/đang thuê được **suy ra từ hợp đồng và lưu trú** hiện hành; CSDL chặn hai hợp đồng chồng lấn thời gian trên cùng một phòng.
- **Tiền thuê đi thẳng từ người thuê tới chủ trọ.** HeyRoom ghi nhận hoá đơn và bằng chứng thanh toán, không giữ hộ hay ăn chia tiền thuê.
- Ngày nghiệp vụ tính theo múi giờ `Asia/Ho_Chi_Minh`.
- **AI là trợ lý, không phải người quyết định.** Ưu tiên tiếng Việt (tiếng Anh thứ cấp), công nghệ "nhàm chán" và ổn định (không microservices).

## ✨ Hiện trạng chức năng (12/2026)

"Đã chạy" nghĩa là chạy end-to-end ở môi trường phát triển và có evidence (API và/hoặc UAT trình duyệt).

| Trạng thái | Chức năng |
|:--|:--|
| ✅ Đã chạy | Xác thực web (cookie HttpOnly, CSRF, refresh, phiên), hồ sơ, đăng xuất |
| ✅ Đã chạy | Đăng ký làm chủ trọ → Admin duyệt → cấp vai trò owner |
| ✅ Đã chạy | CRUD khu trọ → toà (tuỳ chọn) → phòng, thùng rác và khôi phục |
| ✅ Đã chạy | Tin đăng (đăng/lưu trữ), tìm phòng công khai, chi tiết tin, bản đồ TrackAsia, yêu thích |
| ✅ Đã chạy | Yêu cầu thuê và chủ trọ xét duyệt; mời người thuê qua email (hiệu lực 48 giờ) |
| ✅ Đã chạy | Quy trình cho thuê theo checkpoint (yêu cầu → hồ sơ → hợp đồng → ký → nhận phòng), liên hệ chủ trọ qua Zalo |
| ✅ Đã chạy | Hợp đồng: ký điện tử trong app (`IN_APP_SIGNATURE`, mặc định) hoặc ký giấy + scan PDF (`PAPER_SCAN`); quét QR CCCD tự điền thông tin pháp lý |
| ✅ Đã chạy | Không gian người thuê: dashboard, hợp đồng của tôi, hoá đơn của tôi |
| ✅ Đã chạy | Hoá đơn thủ công: lập → rà soát → phát hành; người thuê báo chuyển khoản; chủ trọ xác nhận/từ chối |
| ✅ Đã chạy | Thông báo in-app (chiến dịch của chủ trọ, thông báo toàn nền tảng, hộp thư/badge) |
| ✅ Đã chạy | Audit log, dead-letter, xuất CSV; bài viết/blog có SEO; cài đặt SEO & footer |
| ✅ Đã chạy | Dashboard 3 vai trò (admin/owner/tenant); giao diện tiếng Việt & tiếng Anh |
| 🟡 Dang dở | Phân quyền Staff theo toà ngoài phân hệ hoá đơn; gia hạn hợp đồng, job `ENDING_SOON` |
| 🟡 Dang dở | Chỉ số điện/nước: hoá đơn đã đọc chỉ số đã duyệt nhưng chưa có API ghi chỉ số |
| 🟡 Dang dở | Trợ lý AI tìm phòng V1 (tool calling) — chưa nghiệm thu trên model thật; push OneSignal trên thiết bị thật |
| ⏳ Kế hoạch | Nhắc nợ, sự cố/sửa chữa, yêu cầu trả phòng, hỗ trợ chủ trọ, báo cáo/xuất file |
| ⏳ Kế hoạch | AI đa trợ lý (tenant/owner/admin), RAG tài liệu, gói SaaS chủ trọ (FREE/PLUS/PRO) và cổng thanh toán |
| ⏳ Kế hoạch | Thu nhận dữ liệu IoT (MQTT consumer, thiết bị, telemetry realtime), OCR công tơ điện |
| ⏳ Kế hoạch | Ứng dụng mobile mang thương hiệu HeyRoom và tích hợp đầy đủ backend |

## 🌿 Nhánh và quy trình đóng góp

| Nhánh | Mục đích |
|:--|:--|
| `main` | Trang giới thiệu dự án (README, LICENSE) |
| `develop` | **Mã nguồn / tài liệu mới nhất** — nhánh tích hợp chính |
| `feat/*`, `fix/*`, `docs/*` | Phát triển tính năng, merge vào `develop` qua Pull Request |
| `release/product` | Bản dùng để triển khai môi trường product (chỉ ở `heyroom-be`, `heyroom-fe`) |

- Commit theo [Conventional Commits](https://www.conventionalcommits.org/).
- Không đổi cấu trúc CSDL trực tiếp — chỉ thêm file migration mới.
- Không commit `.env` hay bất kỳ khoá bí mật nào; khoá OneSignal, TrackAsia Places, LLM, JWT chỉ nằm ở backend.

## ⚙️ Về repo `heyroom-fe`

### Màn hình chính

- **Công khai:** trang chủ `/`, tìm phòng `/find-room`, chi tiết tin `/find-room/listing/[slug]`, `/blog`, `/about`, `/contact`, trợ lý AI `/assistant`, đăng ký chủ trọ `/owner-application`, nhận lời mời `/tenant-invitation`, `/login`, `/register`.
- **Tài khoản:** `/account/*` — hồ sơ, thông tin pháp lý (quét QR CCCD), quy trình thuê `/account/rentals`, ký hợp đồng `/account/contracts/{id}/sign`.
- **Không gian theo vai trò:** `/{admin|owner|staff|tenant}/<trang>` (rewrite về nhóm `(dashboard)`), ví dụ `/owner/properties`, `/owner/rentals`, `/tenant/dashboard`. Sidebar ẩn route theo vai trò; các màn chưa có backend hiển thị trang giải thích thay vì gọi API.
- Đa ngôn ngữ `vi` / `en` qua next-intl.

### Chạy local (trên nhánh `develop`)

Cần backend `heyroom-be` đang chạy (mặc định `http://localhost:3001`).

```bash
git clone -b develop https://github.com/HEYROOM-TROOI/heyroom-fe.git
cd heyroom-fe
cp .env.example .env
pnpm install
pnpm dev
```

Mở <http://localhost:3000>.

### Biến môi trường

| Biến | Ý nghĩa |
|:--|:--|
| `NEXT_PUBLIC_API_URL` | URL backend, không kèm `/api/v1` |
| `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_FE` | URL site công khai / origin frontend |
| `NEXT_PUBLIC_TRACKASIA_MAP_KEY` | Key hiển thị bản đồ TrackAsia |
| `NEXT_PUBLIC_ADDRESS_KIT_URL` | URL AddressKit (đơn vị hành chính) |
| `NEXT_PUBLIC_ONESIGNAL_APP_ID` | App ID OneSignal web push |

Khoá bí mật (OneSignal API key, TrackAsia Places key) chỉ đặt ở backend, **không** dùng tiền tố `NEXT_PUBLIC_`.

### Lệnh thường dùng

| Lệnh | Mô tả |
|:--|:--|
| `pnpm dev` | Dev server |
| `pnpm build` / `pnpm start` | Build và chạy production |
| `pnpm type-check` / `pnpm lint` | TypeScript / ESLint |
| `pnpm i18n:check` | Kiểm tra đồng bộ key `vi`/`en` |
| `pnpm gen:api` | Sinh lại client Orval từ OpenAPI của backend |

### Tài liệu

- Hướng dẫn chi tiết: [README nhánh develop](https://github.com/HEYROOM-TROOI/heyroom-fe/blob/develop/README.md)
- Sản phẩm, domain, kiến trúc, ADR: [`heyroom-workspace`](https://github.com/HEYROOM-TROOI/heyroom-workspace/tree/develop/docs)

## 📜 Giấy phép

Phát hành theo giấy phép [MIT](LICENSE) © 2026 HEYROOM-TROOI.

---

<div align="center">

*Created by Tro Oi Team · Đồ án tốt nghiệp — Đại học Công nghệ Đồng Nai (DNTU)*

</div>
