"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { Check, Copy, Download, ImagePlus, Loader2, ScanLine, Send } from "lucide-react";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { Button } from "@/components/ui/button";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { bankName } from "@/lib/banks";
import {
  billReportableAmount,
  reportBillingPayment,
  vietQrUrl,
  type BillDetail,
} from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

function CopyRow({
  label,
  value,
  display,
}: {
  label: string;
  value: string;
  display?: string;
}) {
  const t = useTranslations("billing.pay");
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="font-semibold break-all text-slate-900">{display ?? value}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#123b70]/40 hover:text-[#123b70]"
        aria-label={t("copy", { label })}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600" aria-hidden />
        ) : (
          <Copy className="size-3.5" aria-hidden />
        )}
        {copied ? t("copied") : t("copyShort")}
      </button>
    </div>
  );
}

/**
 * Tenant pays straight into the landlord's account: VietQR with the amount and
 * the bill reference prefilled, then "Tôi đã chuyển khoản" (optional receipt
 * screenshot). HeyRoom never holds the money.
 */
export function VietQrPayCard({
  bill,
  onReported,
}: {
  bill: BillDetail;
  onReported: () => void;
}) {
  const t = useTranslations("billing.pay");
  const fmt = useFormat();
  const transfer = bill.bank_transfer;
  const reportable = billReportableAmount(bill, { reservePending: true });
  const [amount, setAmount] = useState(reportable);
  const [evidence, setEvidence] = useState<File | null>(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const report = useMutation({
    mutationFn: async () => {
      let evidenceId: string | null = null;
      if (evidence) {
        const uploaded = await uploadMultipleFiles({
          files: [evidence],
          title: "Biên lai chuyển khoản",
        });
        evidenceId = uploaded.data?.[0]?.id ?? null;
      }
      return reportBillingPayment(bill.id, {
        amount,
        method: "BANK_TRANSFER",
        idempotency_key: `${idempotencyKey}-${amount}`,
        evidence_file_id: evidenceId,
      });
    },
    onSuccess: () => {
      toast.success(t("reportedToast"));
      setEvidence(null);
      onReported();
    },
    onError: (error: unknown) => toast.apiError(error, t("reportError")),
  });

  if (!transfer || reportable <= 0) return null;
  const qrAmount = Math.min(Math.max(amount, 1), reportable);
  const qr = vietQrUrl(transfer, qrAmount);

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[minmax(240px,320px)_1fr]">
      <div className="flex flex-col items-center gap-3 bg-gradient-to-b from-[#f2f6fc] to-white p-5">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[.14em] text-[#123b70] uppercase">
          <ScanLine className="size-4" aria-hidden /> {t("scanTitle")}
        </p>
        <div
          data-rumi="pay-qr"
          className="rounded-2xl bg-white p-3 shadow-[0_10px_30px_-12px_rgba(18,59,112,0.35)] ring-1 ring-slate-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image, sized by the API */}
          <img
            src={qr}
            alt={t("qrAlt", { amount: fmt.vnd(qrAmount) })}
            className="size-56 object-contain"
          />
        </div>
        <a
          href={qr}
          download={`VietQR-${transfer.reference}.png`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
        >
          <Download className="size-4" aria-hidden /> {t("downloadQr")}
        </a>
        <p className="text-center text-xs leading-5 text-slate-500">{t("scanHint")}</p>
      </div>

      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div>
          <CopyRow label={t("bank")} value={bankName(transfer.bank_bin)} />
          <CopyRow label={t("accountNumber")} value={transfer.bank_account_number} />
          <CopyRow label={t("accountName")} value={transfer.bank_account_name} />
          <CopyRow label={t("amount")} value={String(qrAmount)} display={fmt.vnd(qrAmount)} />
          <CopyRow label={t("content")} value={transfer.reference} />
        </div>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {t("contentWarning")}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormattedNumberInput
            label={t("paidAmount")}
            value={amount}
            onValueChange={(value) => setAmount(Math.min(value ?? 0, reportable))}
            min={1}
            max={reportable}
            step={100_000}
            suffix="₫"
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
            {t("evidence")}
            <span className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 text-sm font-normal text-slate-600 hover:border-[#123b70]/50">
              <ImagePlus className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{evidence?.name ?? t("evidenceHint")}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => setEvidence(event.target.files?.[0] ?? null)}
              />
            </span>
          </label>
        </div>
        <Button
          data-rumi="pay-report"
          className="h-11 rounded-full"
          disabled={report.isPending || amount <= 0}
          onClick={() => report.mutate()}
          leftIcon={
            report.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )
          }
        >
          {t("reportButton", { amount: fmt.vnd(amount) })}
        </Button>
        <p className="text-xs leading-5 text-slate-500">{t("reportHint")}</p>
      </div>
    </div>
  );
}
