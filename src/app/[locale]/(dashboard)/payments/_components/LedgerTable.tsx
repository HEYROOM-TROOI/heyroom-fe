"use client";

import { useTranslations } from "next-intl";
import { ChevronRight, Inbox } from "lucide-react";
import {
  MethodLabel,
  PaymentSourceBadge,
  PaymentStatusBadge,
  TenantAckBadge,
} from "@/components/payments/PaymentBadges";
import { CardTable } from "@/components/ui/card-table";
import { billingNumber, type PaymentListItem } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";

export function LedgerTable({
  rows,
  loading,
  showOwner,
  onOpen,
}: {
  rows: PaymentListItem[];
  loading: boolean;
  showOwner: boolean;
  onOpen: (id: string) => void;
}) {
  const t = useTranslations("billing.ledger");
  const fmt = useFormat();
  if (loading)
    return (
      <div className="space-y-3 p-5">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  if (rows.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 p-12 text-center">
        <Inbox className="size-8 text-slate-300" aria-hidden />
        <p className="font-semibold text-slate-700">{t("empty")}</p>
        <p className="max-w-sm text-sm text-slate-500">{t("emptyHint")}</p>
      </div>
    );
  return (
    <div className="overflow-x-auto">
      <CardTable className="w-full min-w-[960px] text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-4 py-3">{t("col.time")}</th>
            <th className="px-4 py-3">{t("col.payer")}</th>
            {showOwner && <th className="px-4 py-3">{t("col.owner")}</th>}
            <th className="px-4 py-3">{t("col.item")}</th>
            <th className="px-4 py-3 text-right">{t("col.amount")}</th>
            <th className="px-4 py-3">{t("col.method")}</th>
            <th className="px-4 py-3">{t("col.status")}</th>
            <th className="w-10 px-2 py-3" aria-hidden />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr
              key={row.id}
              tabIndex={0}
              onClick={() => onOpen(row.id)}
              onKeyDown={(event) =>
                (event.key === "Enter" || event.key === " ") && onOpen(row.id)
              }
              className="cursor-pointer transition hover:bg-[#f7f9fd] focus-visible:bg-[#f2f6fc] focus-visible:outline-none"
            >
              <td className="px-4 py-3 align-top whitespace-nowrap">
                <p className="font-medium text-slate-900">
                  {fmt.date(row.confirmed_at ?? row.created_at)}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  {row.receipt_number ?? t("noReceipt")}
                </p>
              </td>
              <td className="px-4 py-3 align-top">
                <p className="font-medium text-slate-900">{row.resident_name}</p>
                <p className="text-xs text-slate-500">
                  {row.room_name} · {row.property_name}
                </p>
              </td>
              {showOwner && (
                <td className="px-4 py-3 align-top">
                  <p className="font-medium text-slate-900">{row.owner_name ?? "—"}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {row.destination_account ?? ""}
                  </p>
                </td>
              )}
              <td className="px-4 py-3 align-top">
                <span
                  className={cn(
                    "inline-flex rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
                    row.bill_kind === "MOVE_IN"
                      ? "bg-[#fff1e5] text-[#b85e15]"
                      : "bg-slate-100 text-slate-600",
                  )}
                >
                  {t(`kind.${row.bill_kind}`)}
                </span>
                <p className="mt-1 font-mono text-xs text-slate-500">{row.bill_code}</p>
              </td>
              <td className="px-4 py-3 text-right align-top text-base font-semibold whitespace-nowrap text-slate-900">
                {fmt.vnd(billingNumber(row.amount))}
              </td>
              <td className="px-4 py-3 align-top">
                <div className="flex flex-col items-start gap-1.5">
                  <MethodLabel method={row.method} />
                  <PaymentSourceBadge
                    source={row.source}
                    provider={
                      row.provider_reference && row.source === "SEPAY" ? "SEPAY" : null
                    }
                  />
                </div>
              </td>
              <td className="px-4 py-3 align-top">
                <div className="flex flex-col items-start gap-1.5">
                  <PaymentStatusBadge status={row.status} />
                  {row.source === "OWNER_RECORD" && row.status === "CONFIRMED" && (
                    <TenantAckBadge
                      status={row.tenant_ack_status}
                      confirmedAt={row.confirmed_at}
                    />
                  )}
                </div>
              </td>
              <td className="px-2 py-3 text-slate-300">
                <ChevronRight className="size-4" aria-hidden />
              </td>
            </tr>
          ))}
        </tbody>
      </CardTable>
    </div>
  );
}
