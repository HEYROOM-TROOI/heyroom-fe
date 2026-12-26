"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { bankName } from "@/lib/banks";
import { billingNumber, getBillingPayment } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";

/**
 * "Phiếu thu" (A5) for one confirmed payment. It is a receipt between landlord
 * and tenant — not a VAT invoice — and carries the ledger number and the way
 * the money was confirmed.
 */
export default function ReceiptPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("billing.receipt");
  const tl = useTranslations("billing.ledger");
  const fmt = useFormat();
  const query = useQuery({
    queryKey: ["/api/v1/payments", "detail", id],
    queryFn: ({ signal }) => getBillingPayment(id, signal),
  });
  const payment = query.data?.data;
  if (query.isLoading)
    return <p className="p-10 text-center text-slate-500">{t("loading")}</p>;
  if (!payment || payment.status !== "CONFIRMED" || !payment.receipt_number)
    return <p className="p-10 text-center text-rose-600">{t("unavailable")}</p>;
  const amount = billingNumber(payment.amount);
  const confirmedBy = payment.sepay
    ? tl("detail.bySepay")
    : payment.source === "OWNER_RECORD"
      ? t("byOwner")
      : t("byOwnerAfterReport");

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[148mm] justify-end max-sm:px-4 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#123b70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
        >
          <Printer className="size-4" aria-hidden /> {t("print")}
        </button>
      </div>
      <article
        className="mx-auto max-w-[148mm] bg-white px-10 py-9 font-serif text-[13px] leading-6 text-slate-900 shadow-lg print:shadow-none"
        style={{ fontFamily: '"Times New Roman", Times, serif' }}
      >
        <header className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
          <div>
            <p className="font-bold">{payment.owner_name}</p>
            <p>{payment.property_name}</p>
          </div>
          <div className="text-right">
            <p>
              {t("number")}: <strong>{payment.receipt_number}</strong>
            </p>
            <p>{fmt.dateTime(payment.confirmed_at!)}</p>
          </div>
        </header>
        <h1 className="mt-5 text-center text-xl font-bold tracking-wide uppercase">
          {t("title")}
        </h1>
        <p className="mb-5 text-center italic">{t("subtitle")}</p>
        <dl className="space-y-1.5">
          {[
            [t("payer"), payment.resident_name],
            [t("room"), `${payment.room_name} · ${payment.property_name}`],
            [t("reason"), `${tl(`kind.${payment.bill_kind}`)} · ${payment.bill_code}`],
            [t("method"), tl(`method.${payment.method}`)],
            ...(payment.method === "BANK_TRANSFER" && payment.destination
              ? [
                  [
                    t("account"),
                    `${bankName(payment.destination.bank_bin)} · ${payment.destination.account_number} · ${payment.destination.account_name}`,
                  ],
                ]
              : []),
            ...(payment.sepay?.reference
              ? [[t("bankReference"), payment.sepay.reference]]
              : []),
            [t("confirmedBy"), confirmedBy],
          ].map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="w-40 shrink-0">{label}:</dt>
              <dd className="flex-1 border-b border-dotted border-slate-400 font-semibold">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-center text-lg">
          {t("amount")}: <strong>{fmt.vnd(amount)}</strong>
        </p>
        {payment.note && <p className="mt-2 text-center italic">({payment.note})</p>}
        <div className="mt-8 grid grid-cols-2 gap-6 text-center">
          <div>
            <p className="font-bold">{t("payerSign")}</p>
            <p className="italic">
              {payment.tenant_ack_status === "ACKNOWLEDGED" ? t("ackOnline") : t("signHint")}
            </p>
          </div>
          <div>
            <p className="font-bold">{t("receiverSign")}</p>
            <p className="italic">{t("receiverOnline")}</p>
          </div>
        </div>
        <footer className="mt-10 border-t border-slate-300 pt-2 text-center text-[11px] text-slate-500">
          {t("footer")}
        </footer>
      </article>
    </div>
  );
}
