"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { Spinner } from "@/components/ui";
import { Select } from "@/components/ui/select";
import { useGetNotificationHistory } from "@/api/endpoints/notifications";
import { NotificationHistoryTable } from "./_components/NotificationHistoryTable";

const STATUS_FILTERS = ["", "queued", "sent", "cancelled", "failed"] as const;

export default function NotificationsHistoryPage() {
  const t = useTranslations("notifications");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");

  const { data, isLoading, isError } = useGetNotificationHistory({
    page,
    pageSize: 20,
    ...(status ? { status: status as "queued" | "sent" | "cancelled" | "failed" } : {}),
  });

  const rows = data?.data?.rows ?? [];
  const count = data?.data?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("history.title")} description={t("history.description")} />

      <div className="flex flex-wrap gap-3">
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={STATUS_FILTERS.map((value) => ({
            value,
            label: value ? t(`history.status.${value}`) : t("history.status.all"),
          }))}
          className="w-48"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <div
          className="rounded-lg border p-8 text-center text-sm"
          style={{ color: "var(--danger)" }}
        >
          {t("history.loadError")}
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white">
          <NotificationHistoryTable
            items={rows}
            count={count}
            page={page}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
