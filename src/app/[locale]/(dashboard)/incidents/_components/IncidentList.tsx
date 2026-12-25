"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search, Wrench } from "lucide-react";
import { useListIncidents } from "@/api/endpoints/incident";
import { IncidentBadges, FilterTabs } from "@/components/incidents/incident-ui";
import { DashboardError } from "@/app/[locale]/(dashboard)/dashboard/_components/DashboardUi";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useFormat } from "@/lib/i18n/use-format";
import type { UserRole } from "@/lib/types";

const PAGE_SIZE = 12;

export function IncidentList({ role }: { role: UserRole }) {
  const t = useTranslations("operations.incidents");
  const fmt = useFormat();
  const [status, setStatus] = useState<"OPEN" | "RESOLVED" | "DONE" | "ALL">("OPEN");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const term = useDebounce(search, 300).trim();
  const list = useListIncidents({
    scope: role === "tenant" ? "reported" : "managed",
    ...(status === "ALL" ? {} : { status }),
    ...(term ? { search: term } : {}),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  const data = list.data?.data;
  const rows = data?.rows ?? [];
  const total = data?.count ?? 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          tabs={[
            {
              value: "OPEN",
              label: t(role === "tenant" ? "filter.OPEN_TENANT" : "filter.OPEN"),
              count: data?.summary.open,
            },
            {
              value: "RESOLVED",
              label: t(role === "tenant" ? "filter.RESOLVED_TENANT" : "filter.RESOLVED"),
              count: data?.summary.waiting,
            },
            { value: "DONE", label: t("filter.DONE") },
            { value: "ALL", label: t("filter.ALL") },
          ]}
        />
        <Input
          containerClassName="w-full sm:w-72"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder={t("search")}
          aria-label={t("search")}
          leftElement={<Search className="size-4" />}
        />
      </div>
      {list.isError ? (
        <DashboardError onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <EmptyState
          className="rounded-2xl border border-dashed bg-white"
          icon={<Wrench className="size-7" />}
          title={t("emptyTitle")}
          description={term || status !== "OPEN" ? undefined : t(`empty.${role}`)}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={workspaceHref(role, `/incidents/${row.id}`)}
                className="flex h-full flex-col gap-3 rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span>
                  <span className="line-clamp-2 font-semibold break-words text-slate-900">
                    {row.title}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-slate-500">
                    {row.room_name} · {row.property_name}
                  </span>
                </span>
                <IncidentBadges status={row.status} priority={row.priority} />
                <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>{fmt.dateTime(row.created_at)}</span>
                  {row.technician_name ? (
                    <span>{t("repairer", { name: row.technician_name })}</span>
                  ) : null}
                  {row.status === "RESOLVED" && row.viewer === "tenant" ? (
                    <span className="font-medium text-[#123b70]">{t("pleaseConfirm")}</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {total > PAGE_SIZE ? (
        <Pagination
          meta={{
            page,
            pageSize: PAGE_SIZE,
            total,
            totalPages: Math.ceil(total / PAGE_SIZE),
          }}
          onPageChange={setPage}
        />
      ) : null}
    </>
  );
}
