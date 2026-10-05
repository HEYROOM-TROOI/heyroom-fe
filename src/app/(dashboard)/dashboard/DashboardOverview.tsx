"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  MessageCircle,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types/user";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { OwnerDashboardPanel } from "./_components/OwnerDashboardPanel";
import { AdminDashboardPanel } from "./_components/AdminDashboardPanel";
import { TenantDashboardPanel } from "./_components/TenantDashboardPanel";

const workspaceContent: Record<
  UserRole,
  {
    eyebrow: string;
    title: string;
    description: string;
    actions: Array<{
      title: string;
      description: string;
      href: string;
      icon: typeof Building2;
    }>;
  }
> = {
  admin: {
    eyebrow: "QUẢN TRỊ NỀN TẢNG",
    title: "Điều hành HeyRoom",
    description:
      "Quản lý tài khoản, yêu cầu tham gia dịch vụ và cấu hình nền tảng trong một không gian riêng.",
    actions: [
      {
        title: "Tài khoản",
        description: "Quản lý user, role và quyền truy cập hệ thống.",
        href: "/accounts",
        icon: Users,
      },
      {
        title: "Yêu cầu chủ trọ",
        description: "Duyệt hồ sơ đăng ký sử dụng dịch vụ HeyRoom.",
        href: "/owner-applications",
        icon: Building2,
      },
      {
        title: "Cấu hình nền tảng",
        description: "Quản lý cấu hình vận hành dành cho admin.",
        href: "/settings",
        icon: Settings,
      },
      {
        title: "Nhật ký hệ thống",
        description: "Tra cứu các hoạt động quản trị và thay đổi dữ liệu.",
        href: "/audit-logs",
        icon: ShieldCheck,
      },
    ],
  },
  owner: {
    eyebrow: "KHÔNG GIAN CHỦ TRỌ",
    title: "Quản lý cơ sở cho thuê",
    description:
      "Theo dõi cơ sở, phòng, cư dân và các yêu cầu xem hoặc thuê do khách gửi đến.",
    actions: [
      {
        title: "Cơ sở và phòng",
        description: "Tạo cơ sở, tòa nhà và phòng. Mỗi phòng là một đơn vị cho thuê.",
        href: "/properties",
        icon: Building2,
      },
      {
        title: "Yêu cầu xem / thuê",
        description: "Xem yêu cầu mới và cập nhật trạng thái xử lý.",
        href: "/property-inquiries",
        icon: MessageCircle,
      },
      {
        title: "Cư dân",
        description: "Quản lý hồ sơ cư dân và lịch sử cư trú.",
        href: "/tenants",
        icon: Users,
      },
      {
        title: "Hợp đồng",
        description: "Theo dõi hồ sơ hợp đồng của các phòng đang quản lý.",
        href: "/contracts",
        icon: FileText,
      },
      {
        title: "Hóa đơn",
        description: "Lập và theo dõi hóa đơn trong phạm vi cơ sở.",
        href: "/bills",
        icon: CreditCard,
      },
      {
        title: "Sự cố",
        description: "Tiếp nhận và xử lý yêu cầu hỗ trợ tại khu nhà.",
        href: "/incidents",
        icon: Wrench,
      },
    ],
  },
  staff: {
    eyebrow: "KHÔNG GIAN NHÂN VIÊN",
    title: "Công việc được phân công",
    description: "Mở các khu vực vận hành theo phạm vi cơ sở hoặc tòa nhà được giao.",
    actions: [
      {
        title: "Bảng sự cố",
        description: "Theo dõi và cập nhật tiến độ xử lý sự cố.",
        href: "/incidents",
        icon: Wrench,
      },
      {
        title: "Bảng kỹ thuật viên",
        description: "Xem các công việc kỹ thuật cần phối hợp.",
        href: "/technician-board",
        icon: ClipboardList,
      },
      {
        title: "Phòng",
        description: "Tra cứu phòng trong phạm vi được phân quyền.",
        href: "/rooms",
        icon: Building2,
      },
      {
        title: "Thông báo",
        description: "Xem các thông báo vận hành liên quan.",
        href: "/notifications",
        icon: Bell,
      },
    ],
  },
  tenant: {
    eyebrow: "KHÔNG GIAN NGƯỜI THUÊ",
    title: "Thông tin thuê trọ của bạn",
    description: "Truy cập các thông tin và yêu cầu gắn với hồ sơ thuê của chính bạn.",
    actions: [
      {
        title: "Hợp đồng",
        description: "Xem hồ sơ hợp đồng được liên kết với tài khoản.",
        href: "/contracts",
        icon: FileText,
      },
      {
        title: "Hóa đơn",
        description: "Theo dõi hóa đơn và trạng thái thanh toán.",
        href: "/bills",
        icon: CreditCard,
      },
      {
        title: "Yêu cầu hỗ trợ",
        description: "Gửi hoặc theo dõi các yêu cầu liên quan chỗ ở.",
        href: "/incidents",
        icon: Wrench,
      },
      {
        title: "Thông báo",
        description: "Đọc thông tin được gửi đến tài khoản của bạn.",
        href: "/notifications",
        icon: Bell,
      },
    ],
  },
};

export default function DashboardOverview() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;

  if (!role) return null;

  const content = workspaceContent[role];

  return (
    <section className="mx-auto max-w-6xl py-6 md:py-10" aria-labelledby="workspace-title">
      <p className="text-xs font-semibold tracking-[0.16em] text-[#b85e15]">
        {content.eyebrow}
      </p>
      <h1
        id="workspace-title"
        className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl"
      >
        {content.title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
        {content.description}
      </p>

      {role === "owner" ? (
        <div className="mt-8">
          <OwnerDashboardPanel />
        </div>
      ) : null}
      {role === "admin" ? (
        <div className="mt-8">
          <AdminDashboardPanel />
        </div>
      ) : null}
      {role === "tenant" ? (
        <div className="mt-8">
          <TenantDashboardPanel />
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {content.actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={workspaceHref(role, action.href)}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#b7c8df] hover:shadow-[0_16px_35px_-26px_rgba(18,59,112,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70] transition group-hover:bg-[#123b70] group-hover:text-white">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-slate-900">{action.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{action.description}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
