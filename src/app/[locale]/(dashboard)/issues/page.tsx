"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks";
import { IssuesTable } from "./_components/IssuesTable";
import {
  mockIssues,
  statusConfig,
  priorityConfig,
  categoryLabel,
  statusOptions,
  priorityOptions,
} from "./_mockup";

export default function IssuesPage() {
  const t = useTranslations("operations");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const filtered = mockIssues.filter((i) => {
    const matchSearch =
      !debouncedSearch ||
      i.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      i.room.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      i.reporter.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchStatus = !statusFilter || i.status === statusFilter;
    const matchPriority = !priorityFilter || i.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  });

  const openCount = mockIssues.filter((i) => i.status === "open").length;
  const inProgressCount = mockIssues.filter((i) =>
    ["assigned", "in_progress", "pending_parts"].includes(i.status),
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("issues.list.title")}
        description={t("issues.list.description", {
          openCount,
          inProgressCount,
        })}
        actions={
          <div className="flex gap-2">
            <Link href="/technician-board">
              <Button variant="outline">{t("issues.list.boardButton")}</Button>
            </Link>
            <Link href="/issues/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>
                {t("issues.list.createButton")}
              </Button>
            </Link>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder={t("issues.list.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftElement={<Search className="h-4 w-4" />}
          className="w-80"
        />
        <Select
          options={statusOptions.map(({ value, labelKey }) => ({
            value,
            label: t(labelKey),
          }))}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44"
        />
        <Select
          options={priorityOptions.map(({ value, labelKey }) => ({
            value,
            label: t(labelKey),
          }))}
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="w-40"
        />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <IssuesTable
          issues={filtered}
          statusConfig={statusConfig}
          priorityConfig={priorityConfig}
          categoryLabel={categoryLabel}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
