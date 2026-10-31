"use client";

import { useState, useMemo } from "react";
import { DoorOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useListRoomCheckoutRequests } from "@/api/endpoints/room-checkout-requests";
import type { RoomCheckoutRequestListResponseDataRowsItem } from "@/api/models";
import { useFormat } from "@/lib/i18n/use-format";

const statusLabelKeys: Record<string, string> = {
  pending: "checkout.list.statuses.pending",
  approved: "checkout.list.statuses.approved",
  rejected: "checkout.list.statuses.rejected",
};

const statusVariants: Record<string, "warning" | "success" | "danger" | "default"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function RoomCheckoutRequestsPage() {
  const t = useTranslations("contracts");
  const fmt = useFormat();
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const limit = 20;

  const params = useMemo(
    () => ({
      page,
      limit,
      ...(statusFilter ? { status: statusFilter as "pending" | "approved" | "rejected" } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [page, statusFilter, debouncedSearch],
  );

  const { data, isLoading } = useListRoomCheckoutRequests(params);

  const rows = data?.data?.rows ?? [];
  const totalPages = data?.data?.total_pages ?? 0;

  const statusOptions = useMemo(
    () => [
      { value: "", label: t("checkout.list.statusAll") },
      ...Object.keys(statusLabelKeys).map((value) => ({
        value,
        label: t(statusLabelKeys[value]),
      })),
    ],
    [t],
  );

  return (
    <DataTablePage
      title={isAdminWorkspace ? t("checkout.list.adminTitle") : t("checkout.list.title")}
      description={
        isAdminWorkspace ? t("checkout.list.adminDescription") : t("checkout.list.description")
      }
      icon={<DoorOpen className="h-5 w-5" />}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <Input
            placeholder={t("checkout.list.searchPlaceholder")}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="sm:max-w-xs"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={statusOptions}
            className="sm:max-w-[200px]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : rows.length === 0 ? (
        <div className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          {t("checkout.list.empty")}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.resident")}
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.email")}
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.phone")}
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.requestedDate")}
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.status")}
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("checkout.list.columns.createdAt")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item: RoomCheckoutRequestListResponseDataRowsItem) => {
                return (
                  <tr
                    key={item.id}
                    className="border-b transition-colors hover:bg-[var(--surface-subtle)]"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/room-checkout-requests/${item.id}`}
                        className="font-medium hover:underline"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {item.resident.full_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.resident.email}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.resident.phone}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.requested_move_out_at ? fmt.date(item.requested_move_out_at) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariants[item.status] ?? "default"}>
                        {item.status in statusLabelKeys
                          ? t(statusLabelKeys[item.status])
                          : item.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {fmt.date(item.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {t("checkout.list.pageInfo", { page, total: totalPages })}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {t("checkout.list.previous")}
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {t("checkout.list.next")}
            </button>
          </div>
        </div>
      )}
    </DataTablePage>
  );
}
