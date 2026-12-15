"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Inbox } from "lucide-react";
import { getSepayTransactions } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";

/** Money SePay saw arriving that HeyRoom could not match to a bill automatically. */
export function UnmatchedTransactions() {
  const t = useTranslations("billing.ledger.unmatched");
  const fmt = useFormat();
  const query = useQuery({
    queryKey: ["/api/v1/payment-integrations/sepay/transactions", "unmatched"],
    queryFn: ({ signal }) => getSepayTransactions(true, signal),
    refetchInterval: 60_000,
  });
  const rows = query.data?.data?.rows ?? [];
  if (query.isLoading) return <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />;
  if (rows.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <CheckCircle2 className="size-8 text-emerald-500" aria-hidden />
        <p className="font-semibold text-slate-800">{t("emptyTitle")}</p>
        <p className="text-sm text-slate-500">{t("emptyHint")}</p>
      </div>
    );
  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        <Inbox className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("intro")}
      </p>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{fmt.vnd(row.transfer_amount)}</p>
              <p className="truncate text-sm text-slate-600">{row.content || "—"}</p>
              <p className="text-xs text-slate-500">
                {row.transaction_date ? fmt.dateTime(row.transaction_date) : ""} ·{" "}
                {row.gateway ?? ""} {row.account_number ?? ""}
                {row.reference_code ? ` · ${row.reference_code}` : ""}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              {t(`reason.${row.match_reason ?? "UNKNOWN"}`)}
              {row.bill_code ? ` · ${row.bill_code}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
