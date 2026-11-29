"use client";

import { Link, usePathname } from "@/i18n/navigation";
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
import { useTranslations } from "next-intl";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types/user";
import { PageHeading } from "@/components/dashboard/dashboard-kit";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { unavailableFeatureFor } from "@/lib/navigation/unavailable-features";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";
import { OwnerDashboardPanel } from "./_components/OwnerDashboardPanel";
import { AdminDashboardPanel } from "./_components/AdminDashboardPanel";
import { TenantDashboardPanel } from "./_components/TenantDashboardPanel";

type WorkspaceAction = {
  key: string;
  href: string;
  icon: typeof Building2;
};

const workspaceContent: Record<UserRole, { actions: WorkspaceAction[] }> = {
  admin: {
    actions: [
      { key: "accounts", href: "/accounts", icon: Users },
      { key: "ownerApplications", href: "/owner-applications", icon: Building2 },
      { key: "settings", href: "/settings", icon: Settings },
      { key: "auditLogs", href: "/audit-logs", icon: ShieldCheck },
    ],
  },
  owner: {
    actions: [
      { key: "properties", href: "/properties", icon: Building2 },
      { key: "inquiries", href: "/property-inquiries", icon: MessageCircle },
      { key: "tenants", href: "/tenants", icon: Users },
      { key: "contracts", href: "/contracts", icon: FileText },
      { key: "bills", href: "/bills", icon: CreditCard },
      { key: "incidents", href: "/incidents", icon: Wrench },
    ],
  },
  staff: {
    actions: [
      { key: "incidentBoard", href: "/incidents", icon: Wrench },
      { key: "technicianBoard", href: "/technician-board", icon: ClipboardList },
      { key: "rooms", href: "/rooms", icon: Building2 },
      { key: "notifications", href: "/notifications", icon: Bell },
    ],
  },
  tenant: {
    actions: [
      { key: "contracts", href: "/contracts", icon: FileText },
      { key: "bills", href: "/bills", icon: CreditCard },
      { key: "support", href: "/incidents", icon: Wrench },
      { key: "notifications", href: "/notifications", icon: Bell },
    ],
  },
};

export default function DashboardOverview() {
  const t = useTranslations("dashboard");
  const tUnavailable = useTranslations("navigation.unavailable");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;

  if (!role) return null;

  const actions = workspaceContent[role].actions;

  // VN-daypart greeting; admin renders its own PageHeading inside the panel.
  const vnHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  );
  const daypart = vnHour < 11 ? "morning" : vnHour < 18 ? "afternoon" : "evening";
  const firstName = (user?.fullName ?? user?.email ?? "").trim().split(/\s+/).pop() ?? "";

  return (
    <section aria-labelledby="workspace-title">
      {role !== "admin" ? (
        <PageHeading
          title={
            <span id="workspace-title">
              {t(`overview.greeting.${daypart}`, { name: firstName })}
            </span>
          }
          subtitle={t(`overview.workspace.${role}.description`)}
          subtitleClassName={role === "tenant" ? "hidden sm:block" : undefined}
        />
      ) : null}

      {role === "owner" ? (
        <div className="mt-6">
          <OwnerDashboardPanel />
        </div>
      ) : null}
      {role === "admin" ? <AdminDashboardPanel /> : null}
      {role === "tenant" ? (
        <div className="mt-6">
          <TenantDashboardPanel />
        </div>
      ) : null}

      {/* Other roles get their own panels (queue, cards, tabs) instead. */}
      {role !== "staff" ? null : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            const unavailable = unavailableFeatureFor(action.href);
            if (unavailable) {
              return (
                <div
                  key={action.href}
                  aria-disabled="true"
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-500">
                      {t(`overview.workspace.${role}.actions.${action.key}.title`)}
                    </h2>
                    <UnavailableBadge />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {t(`overview.workspace.${role}.actions.${action.key}.description`)}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {tUnavailable(`reasons.${unavailable.key}`)}
                  </p>
                </div>
              );
            }
            return (
              <Link
                key={action.href}
                href={workspaceHref(role, action.href)}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#b7c8df] hover:shadow-[0_16px_35px_-26px_rgba(18,59,112,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70] transition group-hover:bg-[#123b70] group-hover:text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {t(`overview.workspace.${role}.actions.${action.key}.title`)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {t(`overview.workspace.${role}.actions.${action.key}.description`)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
