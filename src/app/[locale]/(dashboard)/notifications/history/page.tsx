"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { NotificationHistoryTable } from "./_components/NotificationHistoryTable";
import { mockHistory, channelLabel, statusOptions } from "./_mockup";

export default function NotificationsHistoryPage() {
  const t = useTranslations("notifications");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("history.title")} description={t("history.description")} />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder={t("history.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftElement={<Search className="h-4 w-4" />}
          className="w-72"
        />
        <Select
          options={statusOptions.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
          className="w-44"
        />
        <Input type="date" className="w-40" />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <NotificationHistoryTable
          items={mockHistory}
          channelLabel={channelLabel}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
