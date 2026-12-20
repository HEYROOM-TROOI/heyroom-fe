"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, CheckCircle2, Clock3, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFormat } from "@/lib/i18n/use-format";
import { bankName } from "@/lib/banks";
import { platformQrUrl, type PlatformPayment } from "@/lib/api/owner-applications";

/** Plan fee to HeyRoom: VietQR with fixed amount + code (settles automatically), or the receipt once paid. */
function CopyRow({
  label,
  value,
  display,
}: {
  label: string;
  value: string;
  display?: string;
}) {
  const t = useTranslations("public.ownerApplication.pay");
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="truncate font-semibold text-slate-900">{display ?? value}</p>
      </div>
      <button
        type="button"
        onClick={() =>
          void navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          })
        }
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#123b70]/40 hover:text-[#123b70]"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600" aria-hidden />
        ) : (
          <Copy className="size-3.5" aria-hidden />
        )}
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}

export function PlatformPayPanel({
  payment,
  onCheck,
  checking,
}: {
  payment: PlatformPayment;
  onCheck: () => void;
  checking: boolean;
}) {
  const t = useTranslations("public.ownerApplication.pay");
  const tv = useTranslations("promotions.field");
  const fmt = useFormat();
  if (payment.status !== "PENDING" || !payment.transfer) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
        <CheckCircle2 className="size-5" aria-hidden />
        <p className="mt-2 font-semibold">
          {t("paid", {
            amount: fmt.vnd(payment.paid_amount ?? payment.amount),
            time: payment.paid_at ? fmt.dateTime(payment.paid_at) : "",
          })}
        </p>
        {payment.receipt_number && (
          <p className="mt-1 text-sm">{t("receipt", { number: payment.receipt_number })}</p>
        )}
        <p className="mt-2 text-xs text-emerald-800/80">{t("receiptNote")}</p>
      </div>
    );
  }
  const transfer = payment.transfer;
  const qr = platformQrUrl(transfer);
  return (
    <div className="grid gap-6 md:grid-cols-[260px_1fr]">
      <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image */}
        <img
          src={qr}
          alt={t("qrAlt", { amount: fmt.vnd(transfer.amount) })}
          className="size-56 rounded-xl bg-white object-contain p-2"
        />
        <a
          href={qr}
          download={`VietQR-${transfer.content}.png`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:underline"
        >
          <Download className="size-4" aria-hidden /> {t("download")}
        </a>
      </div>
      <div>
        <CopyRow label={t("bank")} value={bankName(transfer.bank_bin) || transfer.bank_code} />
        <CopyRow label={t("account")} value={transfer.account_number} />
        <CopyRow label={t("holder")} value={transfer.account_name} />
        <CopyRow
          label={t("amount")}
          value={String(transfer.amount)}
          display={fmt.vnd(transfer.amount)}
        />
        {payment.discount_amount > 0 && (
          <p className="py-2 text-sm text-emerald-800">
            {tv("paidWith", {
              code: payment.voucher_code ?? "",
              amount: fmt.vnd(payment.discount_amount),
            })}
          </p>
        )}
        <CopyRow label={t("content")} value={transfer.content} />
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <Clock3
            className="mt-0.5 size-4 shrink-0 animate-pulse motion-reduce:animate-none"
            aria-hidden
          />{" "}
          {t("waiting")}
        </p>
        <p className="mt-2 text-xs text-slate-500">
          {t("expires", { time: fmt.dateTime(payment.expires_at) })}
        </p>
        <div className="mt-4 flex justify-end">
          <Button className="rounded-full" loading={checking} onClick={onCheck}>
            {checking ? t("checking") : t("check")}
          </Button>
        </div>
      </div>
    </div>
  );
}
