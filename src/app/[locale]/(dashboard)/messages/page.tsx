"use client";

import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MessagesScreen, type MessagesRole } from "@/components/messaging/MessagesScreen";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";
import { useAuthStore } from "@/lib/stores/auth.store";

/** Messages inside the dashboard: owner/staff/tenant conversations, admin support queue (MESSAGING §7.9). */
export default function MessagesPage() {
  const t = useTranslations("messaging");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = (workspaceFromPath(pathname) ??
    user?.primaryRole ??
    user?.role ??
    "tenant") as MessagesRole;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={role === "admin" ? t("descriptionAdmin") : t("description")}
      />
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
        <MessagesScreen role={role} />
      </Suspense>
    </div>
  );
}
