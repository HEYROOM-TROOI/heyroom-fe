"use client";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useAuthStore } from "@/lib/stores";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";
import { useGetNotifications } from "@/api/endpoints/notifications";
import { NotificationsQuickLinks } from "./_components/NotificationsQuickLinks";
import { RecentNotifications } from "./_components/RecentNotifications";
import { PushSettingsCard } from "./_components/PushSettingsCard";

export default function NotificationsPage() {
  const t = useTranslations("notifications");
  const pathname = usePathname();
  const primaryRole = useAuthStore((state) => state.user?.primaryRole);
  // The workspace on the URL decides the variant: an owner+tenant account
  // viewing /tenant/notifications sees the inbox, not the campaign tools.
  const workspace = workspaceFromPath(pathname) ?? primaryRole;
  const isManager = workspace === "owner" || workspace === "staff";
  const { data, isLoading } = useGetNotifications({
    page: 1,
    pageSize: 8,
  });

  const notifications = data?.data?.rows ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("root.title")}
        description={isManager ? t("root.description") : t("root.inboxDescription")}
        // Task 45 §4.4: tenants only read their inbox; campaign surfaces are
        // manager-only (the API enforces the same boundary server-side).
        actions={
          isManager ? (
            <Link href="/notifications/create">
              <Button leftIcon={<Send className="h-4 w-4" />}>{t("root.sendAction")}</Button>
            </Link>
          ) : undefined
        }
      />

      {isManager && <NotificationsQuickLinks />}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <RecentNotifications notifications={notifications} />
      )}
      <PushSettingsCard />
    </div>
  );
}
