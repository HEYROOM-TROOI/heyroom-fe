"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";

const roleLabels: Record<UserRole, string> = {
  admin: "Dashboard quản trị HeyRoom",
  owner: "Dashboard chủ trọ",
  staff: "Không gian làm việc của nhân viên",
  tenant: "Không gian người thuê",
};

export default function DashboardIndexPage() {
  const user = useAuthStore((state) => state.user);
  const capabilities = user?.dashboardCapabilities ?? [];
  return (
    <section className="mx-auto max-w-3xl py-10">
      <p className="text-sm font-semibold text-[#b85e15]">KHÔNG GIAN CỦA BẠN</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        Xin chào, {user?.fullName}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Chọn một không gian bạn được cấp quyền để tiếp tục.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {capabilities.map((role) => (
          <Link
            key={role}
            href={ROLE_DASHBOARD_ROUTES[role]}
            className="group flex min-h-24 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#123b70] hover:shadow-sm"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70]">
              <LayoutDashboard className="size-5" />
            </span>
            <span className="text-sm font-semibold text-slate-800 group-hover:text-[#123b70]">
              {roleLabels[role]}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
