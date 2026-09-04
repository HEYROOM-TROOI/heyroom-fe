# 🏠 HeyRoom Frontend

> **Next.js 14** Admin Web + Tenant Portal cho hệ thống quản lý nhà cho thuê tích hợp AI Agent + IoT.

---

## 🚀 Quick Start

```bash
# 1. Cài dependencies
npm install

# 2. Tạo .env.local
cp .env.example .env.local
# Sửa NEXT_PUBLIC_API_URL nếu cần

# 3. Chạy dev
npm run dev
```

Mở <http://localhost:3000>.

---

## 📁 Cấu trúc

```
src/
├── app/                       ← Next.js App Router
│   ├── (auth)/               ← login, register
│   ├── (admin)/              ← Owner/Staff: dashboard, properties, rooms, ...
│   └── (tenant)/             ← Tenant: bills, payments, chat-ai, ...
├── components/
│   ├── ui/                   ← shadcn/ui base
│   ├── layout/               ← Header, sidebar
│   ├── forms/                ← PropertyForm, TenantForm, ...
│   ├── charts/               ← Recharts wrappers
│   ├── ai/                   ← ChatWindow, ChatMessage
│   ├── iot/                  ← RealtimeChart, DeviceCard
│   └── ocr/                  ← ImageUpload, OCRResultModal
├── hooks/                    ← useAuth, useProperties, useIotRealtime
├── services/                 ← API services (axios)
├── stores/                   ← Zustand stores
├── lib/                      ← utilities
├── types/                    ← TypeScript types
└── constants/
```

Xem chi tiết: `../docs/00_STRUCTURE/HEYROOM_PROJECT_STRUCTURE.md`

---

## 🌐 Routes chính

| Path | Role | Mô tả |
|:-----|:-----|:------|
| `/login` | All | Đăng nhập |
| `/admin/dashboard` | Admin/Owner/Staff | Tổng quan |
| `/admin/properties` | Admin/Owner/Staff | Quản lý khu nhà |
| `/admin/rooms` | Admin/Owner/Staff | Quản lý phòng |
| `/admin/tenants` | Admin/Owner/Staff | Người thuê |
| `/admin/contracts` | Admin/Owner/Staff | Hợp đồng |
| `/admin/utilities` | Admin/Owner/Staff | Điện nước + OCR |
| `/admin/billing` | Admin/Owner/Staff | Hóa đơn |
| `/admin/payments` | Admin/Owner/Staff | Thanh toán |
| `/admin/maintenance` | Admin/Owner/Staff | Yêu cầu bảo trì |
| `/admin/ai-assistant` | Admin/Owner/Staff | Chat với AI Agent |
| `/admin/iot-devices` | Admin/Owner/Staff | Quản lý thiết bị IoT |
| `/admin/reports` | Admin/Owner/Staff | Báo cáo |
| `/tenant/home` | Tenant | Trang chủ tenant |
| `/tenant/bills` | Tenant | Hóa đơn của tôi |
| `/tenant/payments` | Tenant | Lịch sử thanh toán |
| `/tenant/maintenance` | Tenant | Gửi yêu cầu bảo trì |
| `/tenant/chat-ai` | Tenant | Chat AI |
| `/tenant/profile` | Tenant | Hồ sơ cá nhân |

---

## 🧱 Tech Stack

- **Next.js 14** (App Router)
- **TypeScript 5.6**
- **Tailwind CSS** + shadcn/ui
- **TanStack Query** (server state)
- **Zustand** (client state)
- **React Hook Form + Zod** (forms)
- **Recharts** (charts)
- **Axios** (API client)
- **Socket.IO Client** (realtime)

---

## 📂 Related Repos

| Repo | Mô tả |
|:-----|:------|
| [`heyroom-workspace`](../heyroom-workspace) | Workspace root |
| [`heyroom-backend`](../heyroom-backend) | Backend API |
| [`heyroom-iot-firmware`](../heyroom-iot-firmware) | ESP32 Firmware |

---

*Đồ án tốt nghiệp — DNTU*
