"use client";
import Link from "next/link";
import { Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useGetNotifications } from "@/api/endpoints/notifications";
import { NotificationsQuickLinks } from "./_components/NotificationsQuickLinks";
import { RecentNotifications } from "./_components/RecentNotifications";

export default function NotificationsPage() {
  const { data, isLoading } = useGetNotifications({
    page: 1,
    pageSize: 10,
    sortOrder: "desc",
    sortField: "created_at",
    filters: "deleted_at==null",
  });

  const notifications = data?.data?.rows ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Thông báo"
        description="Gửi thông báo tới cư dân theo nhiều hình thức"
        actions={
          <Link href="/notifications/create">
            <Button leftIcon={<Send className="h-4 w-4" />}>Gửi thông báo</Button>
          </Link>
        }
      />

      <NotificationsQuickLinks />
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <RecentNotifications notifications={notifications} />
      )}
    </div>
  );
}
