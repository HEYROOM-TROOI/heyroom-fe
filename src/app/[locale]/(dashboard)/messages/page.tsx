"use client";

import { Suspense, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { PenSquare } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AdminNewMessageDialog } from "@/components/messaging/AdminNewMessageDialog";
import { MessagesScreen, type MessagesRole } from "@/components/messaging/MessagesScreen";
import { usePathname as useLocalePathname, useRouter } from "@/i18n/navigation";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";
import { useAuthStore } from "@/lib/stores/auth.store";

/** Messages inside the dashboard: owner/staff/tenant conversations, admin support queue (MESSAGING §7.9). */
export default function MessagesPage() {
  const t = useTranslations("messaging");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const localePath = useLocalePathname();
  const [composing, setComposing] = useState(false);
  const role = (workspaceFromPath(pathname) ??
    user?.primaryRole ??
    user?.role ??
    "tenant") as MessagesRole;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={role === "admin" ? t("descriptionAdmin") : t("description")}
        actions={
          role === "admin" ? (
            <Button leftIcon={<PenSquare />} onClick={() => setComposing(true)}>
              {t("newMessage.button")}
            </Button>
          ) : undefined
        }
      />
      {role === "admin" ? (
        <AdminNewMessageDialog
          open={composing}
          onOpenChange={setComposing}
          onOpened={(id) => router.replace(`${localePath}?c=${id}`)}
        />
      ) : null}
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
        <MessagesScreen role={role} />
      </Suspense>
    </div>
  );
}
