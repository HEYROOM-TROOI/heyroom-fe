"use client";
import { useTranslations } from "next-intl";
import { FileText, History, Megaphone, Send } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { useAuthStore } from "@/lib/stores";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";

/** Notification centre inside a workspace; owners/staff also reach their campaign tools, admins the platform console. */
export default function NotificationsPage() {
  const t = useTranslations("notifications.center");
  const pathname = usePathname();
  const primaryRole = useAuthStore((state) => state.user?.primaryRole);
  // The workspace on the URL decides: an owner+tenant account on /tenant/notifications sees no campaign tools.
  const workspace = workspaceFromPath(pathname) ?? primaryRole;
  const isManager = workspace === "owner" || workspace === "staff";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={isManager ? t("descriptionManager") : t("description")}
        actions={
          isManager ? (
            <div className="flex flex-wrap gap-2">
              <Link href="/notifications/history">
                <Button variant="outline" leftIcon={<History className="h-4 w-4" />}>
                  {t("actions.history")}
                </Button>
              </Link>
              <Link href="/notifications/templates">
                <Button variant="outline" leftIcon={<FileText className="h-4 w-4" />}>
                  {t("actions.templates")}
                </Button>
              </Link>
              <Link href="/notifications/create">
                <Button leftIcon={<Send className="h-4 w-4" />}>{t("actions.send")}</Button>
              </Link>
            </div>
          ) : workspace === "admin" ? (
            <Link href="/platform-notifications">
              <Button variant="outline" leftIcon={<Megaphone className="h-4 w-4" />}>
                {t("actions.platform")}
              </Button>
            </Link>
          ) : undefined
        }
      />
      <NotificationCenter />
    </div>
  );
}
