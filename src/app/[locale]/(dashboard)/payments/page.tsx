"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownToLine,
  Banknote,
  CircleDollarSign,
  Clock4,
  Landmark,
  Search,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { LedgerTable } from "./_components/LedgerTable";
import { PaymentDetailDialog } from "./_components/PaymentDetailDialog";
import { UnmatchedTransactions } from "./_components/UnmatchedTransactions";
import { DepositRefunds } from "./_components/DepositRefunds";
import {
  billingNumber,
  billingQueryKeys,
  exportBillingPayments,
  getBillingPayments,
  getBillingProperties,
  getSepayStatus,
  sepayQueryKey,
  type LedgerFilters,
  type PaymentListItem,
} from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores/auth.store";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";

const PAGE_SIZE = 20;

/**
 * "Sổ thu": every payment in the actor's scope — who paid whom, how much, how
 * it was confirmed. Owners reconcile here; admins read the platform ledger
 * (accounts masked in the list, every detail view audited); tenants see theirs.
 */
export default function PaymentLedgerPage() {
  const t = useTranslations("billing.ledger");
  const fmt = useFormat();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAdmin = pathname.startsWith("/admin/") || (user?.roles?.includes("admin") ?? false);
  const isOwner = !isAdmin && (user?.roles?.includes("owner") ?? false);
  const isTenantView =
    pathname.startsWith("/tenant/") ||
    !(user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)) ?? false);
  const canManage = !isTenantView;
  const searchParams = useSearchParams();
  // Deep links from dashboards/notifications: ?status=PENDING&property_id=…
  const [filters, setFilters] = useState<LedgerFilters>(() => {
    const status = searchParams.get("status");
    const propertyId = searchParams.get("property_id");
    return {
      ...(status && ["PENDING", "CONFIRMED", "FAILED"].includes(status)
        ? { status: status as LedgerFilters["status"] }
        : {}),
      ...(propertyId && /^[0-9a-f-]{36}$/i.test(propertyId)
        ? { property_id: propertyId }
        : {}),
    };
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<"ledger" | "unmatched">("ledger");
  const [detailId, setDetailId] = useState<string | null>(null);
  const set = (patch: LedgerFilters) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
    enabled: canManage,
  });
  const sepay = useQuery({
    queryKey: sepayQueryKey,
    queryFn: ({ signal }) => getSepayStatus(signal),
    enabled: isOwner,
  });
  const params = useMemo(
    () =>
      Object.fromEntries(
        Object.entries({ ...filters, q: search.trim() || undefined }).filter(
          ([, value]) => value,
        ),
      ) as LedgerFilters,
    [filters, search],
  );
  const query = useQuery({
    queryKey: [...billingQueryKeys.payments, params, page],
    queryFn: ({ signal }) =>
      getBillingPayments({ ...params, page, pageSize: PAGE_SIZE }, signal),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
  const exportRows = useMutation({
    mutationFn: async () => {
      const [{ data }, XLSX] = await Promise.all([
        exportBillingPayments(params),
        import("xlsx"),
      ]);
      const rows = (data?.rows ?? []).map((row) => toSheetRow(row, t, isAdmin));
      const sheet = XLSX.utils.json_to_sheet(rows);
      sheet["!cols"] = Object.keys(rows[0] ?? {}).map(() => ({ wch: 20 }));
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "So thu");
      XLSX.writeFile(book, `HeyRoom-so-thu-${new Date().toISOString().slice(0, 10)}.xlsx`);
      return rows.length;
    },
    onSuccess: (count) => toast.success(t("exportedToast", { count })),
    onError: (error: unknown) => toast.apiError(error, t("exportError")),
  });
  const data = query.data?.data;
  const summary = data?.summary;
  const total = data?.count ?? 0;

  const cards = [
    {
      icon: CircleDollarSign,
      label: t("cards.confirmed"),
      value: fmt.vnd(summary?.confirmed_total ?? 0),
      hint: t("cards.count", { count: summary?.confirmed_count ?? 0 }),
      tone: "text-emerald-600 bg-emerald-50",
    },
    {
      icon: Clock4,
      label: t("cards.pending"),
      value: fmt.vnd(summary?.pending_total ?? 0),
      hint: t("cards.count", { count: summary?.pending_count ?? 0 }),
      tone: "text-amber-600 bg-amber-50",
    },
    {
      icon: Landmark,
      label: t("cards.transfer"),
      value: fmt.vnd(summary?.transfer_total ?? 0),
      hint: t("cards.cash", { amount: fmt.vnd(summary?.cash_total ?? 0) }),
      tone: "text-[#123b70] bg-[#edf3fb]",
    },
    {
      icon: AlertTriangle,
      label: t("cards.disputed"),
      value: String(summary?.disputed_count ?? 0),
      hint: t("cards.disputedHint"),
      tone: "text-rose-600 bg-rose-50",
    },
  ];
  const select =
    "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-[#123b70] focus:outline-none";

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        title={isAdmin ? t("titleAdmin") : isTenantView ? t("titleTenant") : t("title")}
        description={isAdmin ? t("descAdmin") : isTenantView ? t("descTenant") : t("desc")}
        actions={
          canManage ? (
            <Button
              variant="outline"
              className="rounded-full"
              disabled={exportRows.isPending || total === 0}
              onClick={() => exportRows.mutate()}
              leftIcon={<ArrowDownToLine className="size-4" />}
            >
              {t("export")}
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                card.tone,
              )}
            >
              <card.icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-0.5 truncate text-lg font-bold text-slate-900">{card.value}</p>
              <p className="text-xs text-slate-500">{card.hint}</p>
            </div>
          </div>
        ))}
      </div>

      {isOwner && sepay.data?.data?.connected && (
        <div role="tablist" className="flex gap-2">
          {(["ledger", "unmatched"] as const).map((key) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                tab === key
                  ? "border-[#123b70] bg-[#123b70] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
              )}
            >
              {t(`tabs.${key}`)}
              {key === "unmatched" && (sepay.data?.data?.unmatched_count ?? 0) > 0 && (
                <span className="ml-2 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">
                  {sepay.data?.data?.unmatched_count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {tab === "unmatched" ? (
        <UnmatchedTransactions />
      ) : (
        <>
          <div
            data-filters=""
            className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <label className="relative min-w-60 flex-1">
              <span className="sr-only">{t("filters.search")}</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={t("filters.searchPlaceholder")}
                className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-[#123b70] focus:outline-none"
              />
            </label>
            {canManage && (
              <select
                aria-label={t("filters.property")}
                className={select}
                value={filters.property_id ?? ""}
                onChange={(event) => set({ property_id: event.target.value || undefined })}
              >
                <option value="">{t("filters.allProperties")}</option>
                {(properties.data?.data?.rows ?? []).map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label={t("filters.kind")}
              className={select}
              value={filters.kind ?? ""}
              onChange={(event) =>
                set({ kind: (event.target.value || undefined) as LedgerFilters["kind"] })
              }
            >
              <option value="">{t("filters.allKinds")}</option>
              <option value="MOVE_IN">{t("kind.MOVE_IN")}</option>
              <option value="MONTHLY">{t("kind.MONTHLY")}</option>
            </select>
            <select
              aria-label={t("filters.method")}
              className={select}
              value={filters.method ?? ""}
              onChange={(event) =>
                set({ method: (event.target.value || undefined) as LedgerFilters["method"] })
              }
            >
              <option value="">{t("filters.allMethods")}</option>
              <option value="BANK_TRANSFER">{t("method.BANK_TRANSFER")}</option>
              <option value="CASH">{t("method.CASH")}</option>
            </select>
            <select
              aria-label={t("filters.status")}
              className={select}
              value={filters.status ?? ""}
              onChange={(event) =>
                set({ status: (event.target.value || undefined) as LedgerFilters["status"] })
              }
            >
              <option value="">{t("filters.allStatuses")}</option>
              {(["CONFIRMED", "PENDING", "FAILED"] as const).map((status) => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              {t("filters.from")}
              <input
                type="date"
                className={select}
                value={filters.from ?? ""}
                onChange={(event) => set({ from: event.target.value || undefined })}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              {t("filters.to")}
              <input
                type="date"
                className={select}
                min={filters.from}
                value={filters.to ?? ""}
                onChange={(event) => set({ to: event.target.value || undefined })}
              />
            </label>
          </div>

          {query.isError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              {t("loadError")}
            </p>
          )}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <LedgerTable
              rows={data?.rows ?? []}
              loading={query.isLoading}
              showOwner={isAdmin}
              onOpen={setDetailId}
            />
            {total > PAGE_SIZE && (
              <Pagination
                meta={{
                  page,
                  pageSize: PAGE_SIZE,
                  total,
                  totalPages: Math.ceil(total / PAGE_SIZE),
                }}
                onPageChange={setPage}
              />
            )}
          </div>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <Banknote className="size-4" aria-hidden /> {isAdmin ? t("footAdmin") : t("foot")}
          </p>
          <DepositRefunds />
        </>
      )}
      <PaymentDetailDialog paymentId={detailId} onClose={() => setDetailId(null)} />
    </div>
  );
}

function toSheetRow(
  row: PaymentListItem,
  t: (key: string, values?: Record<string, string | number>) => string,
  isAdmin: boolean,
) {
  return {
    [t("sheet.time")]: new Date(row.confirmed_at ?? row.created_at).toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
    }),
    [t("sheet.receipt")]: row.receipt_number ?? "",
    [t("sheet.payer")]: row.resident_name,
    [t("sheet.room")]: `${row.room_name} · ${row.property_name}`,
    ...(isAdmin ? { [t("sheet.owner")]: row.owner_name ?? "" } : {}),
    [t("sheet.kind")]: t(`kind.${row.bill_kind}`),
    [t("sheet.bill")]: row.bill_code,
    [t("sheet.amount")]: billingNumber(row.amount),
    [t("sheet.method")]: t(`method.${row.method}`),
    [t("sheet.source")]: t(`source.${row.source}`),
    [t("sheet.status")]: t(`status.${row.status}`),
    [t("sheet.account")]: row.destination_account ?? "",
    [t("sheet.reference")]: row.provider_reference ?? "",
  };
}
