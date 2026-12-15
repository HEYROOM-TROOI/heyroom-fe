"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, FileText, ImageIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MethodLabel,
  PaymentSourceBadge,
  PaymentStatusBadge,
  TenantAckBadge,
} from "@/components/payments/PaymentBadges";
import { Link } from "@/i18n/navigation";
import { bankName } from "@/lib/banks";
import { billingNumber, getBillingPayment } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";

const fileUrl = (fileId: string) =>
  `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? ""}/api/v1/files/${encodeURIComponent(fileId)}/content`;

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-1.5 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium break-words text-slate-900">{value}</dd>
    </div>
  );
}

/** One ledger entry with its proof trail (opening it as admin is audited by the backend). */
export function PaymentDetailDialog({
  paymentId,
  onClose,
}: {
  paymentId: string | null;
  onClose: () => void;
}) {
  const t = useTranslations("billing.ledger");
  const fmt = useFormat();
  const query = useQuery({
    queryKey: ["/api/v1/payments", "detail", paymentId],
    queryFn: ({ signal }) => getBillingPayment(paymentId!, signal),
    enabled: Boolean(paymentId),
  });
  const payment = query.data?.data;
  return (
    <Dialog open={Boolean(paymentId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("detail.title")}</DialogTitle>
          <DialogDescription>{t("detail.description")}</DialogDescription>
        </DialogHeader>
        {query.isLoading || !payment ? (
          <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[#f2f6fc] to-white p-4">
              <div>
                <p className="font-mono text-xs text-slate-500">
                  {payment.receipt_number ?? t("noReceipt")}
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {fmt.vnd(billingNumber(payment.amount))}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <PaymentStatusBadge status={payment.status} />
                <PaymentSourceBadge
                  source={payment.source}
                  provider={payment.sepay ? "SEPAY" : null}
                />
                {payment.source === "OWNER_RECORD" && payment.status === "CONFIRMED" && (
                  <TenantAckBadge
                    status={payment.tenant_ack_status}
                    confirmedAt={payment.confirmed_at}
                  />
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <section>
                <h3 className="mb-1 text-xs font-bold tracking-[.12em] text-[#b85e15] uppercase">
                  {t("detail.payer")}
                </h3>
                <dl>
                  <Row label={t("detail.name")} value={payment.resident_name} />
                  <Row label={t("detail.phone")} value={payment.resident_phone} />
                  <Row
                    label={t("detail.room")}
                    value={`${payment.room_name} · ${payment.property_name}`}
                  />
                </dl>
              </section>
              <section>
                <h3 className="mb-1 text-xs font-bold tracking-[.12em] text-[#b85e15] uppercase">
                  {t("detail.payee")}
                </h3>
                <dl>
                  <Row label={t("detail.owner")} value={payment.owner_name} />
                  <Row
                    label={t("detail.account")}
                    value={
                      payment.method === "BANK_TRANSFER" && payment.destination
                        ? `${bankName(payment.destination.bank_bin)} · ${payment.destination.account_number}`
                        : null
                    }
                  />
                  <Row
                    label={t("detail.accountName")}
                    value={
                      payment.method === "BANK_TRANSFER"
                        ? payment.destination?.account_name
                        : null
                    }
                  />
                </dl>
              </section>
            </div>

            <section>
              <h3 className="mb-1 text-xs font-bold tracking-[.12em] text-[#b85e15] uppercase">
                {t("detail.transaction")}
              </h3>
              <dl>
                <Row
                  label={t("detail.item")}
                  value={`${t(`kind.${payment.bill_kind}`)} · ${payment.bill_code}`}
                />
                <Row
                  label={t("detail.method")}
                  value={<MethodLabel method={payment.method} />}
                />
                <Row label={t("detail.reportedAt")} value={fmt.dateTime(payment.created_at)} />
                <Row
                  label={t("detail.confirmedAt")}
                  value={payment.confirmed_at ? fmt.dateTime(payment.confirmed_at) : null}
                />
                <Row
                  label={t("detail.confirmedBy")}
                  value={payment.sepay ? t("detail.bySepay") : payment.confirmed_by_name}
                />
                <Row label={t("detail.recordedBy")} value={payment.created_by_name} />
                <Row label={t("detail.note")} value={payment.note} />
                <Row label={t("detail.rejection")} value={payment.rejection_reason} />
                <Row label={t("detail.tenantNote")} value={payment.tenant_ack_note} />
              </dl>
            </section>

            {payment.sepay && (
              <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                <h3 className="mb-1 text-xs font-bold tracking-[.12em] text-indigo-700 uppercase">
                  {t("detail.sepayTitle")}
                </h3>
                <dl>
                  <Row label={t("detail.bank")} value={payment.sepay.bank} />
                  <Row
                    label={t("detail.receivingAccount")}
                    value={payment.sepay.account_number}
                  />
                  <Row label={t("detail.bankReference")} value={payment.sepay.reference} />
                  <Row label={t("detail.content")} value={payment.sepay.content} />
                  <Row
                    label={t("detail.bankTime")}
                    value={
                      payment.sepay.transaction_date
                        ? fmt.dateTime(payment.sepay.transaction_date)
                        : null
                    }
                  />
                </dl>
              </section>
            )}

            {payment.events.length > 0 && (
              <section>
                <h3 className="mb-2 text-xs font-bold tracking-[.12em] text-[#b85e15] uppercase">
                  {t("detail.timeline")}
                </h3>
                <ol className="relative space-y-3 border-l-2 border-slate-200 pl-4">
                  {payment.events.map((event, index) => (
                    <li key={index} className="relative">
                      <span
                        className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-[#123b70] ring-4 ring-white"
                        aria-hidden
                      />
                      <p className="text-sm font-medium text-slate-900">
                        {t.has(`events.${event.event_type}`)
                          ? t(`events.${event.event_type}`)
                          : event.event_type}
                      </p>
                      <p className="text-xs text-slate-500">
                        {fmt.dateTime(event.created_at)}
                        {event.actor_name ? ` · ${event.actor_name}` : ""}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              {payment.receipt_number && payment.status === "CONFIRMED" && (
                <Link
                  href={`/print/receipts/${payment.id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
                >
                  <FileText className="size-4" aria-hidden /> {t("detail.printReceipt")}
                </Link>
              )}
              {payment.evidence_file_id && (
                <a
                  href={fileUrl(payment.evidence_file_id)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
                >
                  <ImageIcon className="size-4" aria-hidden /> {t("detail.evidence")}
                </a>
              )}
              <Link
                href={`/bills/${payment.bill_id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
              >
                <ExternalLink className="size-4" aria-hidden /> {t("detail.openBill")}
              </Link>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
