"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { useFormat } from "@/lib/i18n/use-format";
import { CHECKOUT_STATUS_VARIANT, useCheckoutList } from "@/lib/api/checkout";

/** Sổ thu also shows money going back: deposit refunds from move-outs (PO Q4). */
export function DepositRefunds() {
  const t = useTranslations("contracts.checkout");
  const fmt = useFormat();
  const list = useCheckoutList({ refunds: true, pageSize: 20 });
  const rows = list.data?.data?.rows ?? [];
  if (list.isLoading) return null;
  return (
    <section className="rounded-2xl border bg-white">
      <h2 className="border-b px-5 py-4 text-base font-semibold">{t("refundsTitle")}</h2>
      {rows.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-500">{t("refundsEmpty")}</p>
      ) : (
        <ul className="divide-y">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/room-checkout-requests/${row.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-900">
                    {row.resident_name} · {row.room_name}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {row.refund_paid_at
                      ? fmt.dateTime(row.refund_paid_at)
                      : row.refund_due_date
                        ? `${t("refund.due", { date: fmt.date(row.refund_due_date) })}`
                        : ""}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900">
                    − {fmt.vnd(row.deposit_refund_amount ?? 0)}
                  </span>
                  <Badge variant={CHECKOUT_STATUS_VARIANT[row.status]}>
                    {t(`statuses.${row.status}`)}
                  </Badge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
