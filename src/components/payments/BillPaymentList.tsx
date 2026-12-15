"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import {
  BadgeCheck,
  Banknote,
  Check,
  FileText,
  Plus,
  ShieldAlert,
  Undo2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  acknowledgeBillingPayment,
  billingNumber,
  billReportableAmount,
  confirmBillingPayment,
  rejectBillingPayment,
  reportBillingPayment,
  withdrawBillingPayment,
  type BillDetail,
  type BillingPayment,
  type PaymentMethod,
} from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

type ReasonAction = {
  kind: "reject" | "withdraw" | "dispute";
  payment: BillingPayment;
} | null;

/**
 * Money received on one bill, with the actions each side may take:
 * owner confirms/rejects a reported transfer, records cash and can withdraw
 * their own record; the tenant confirms or disputes what the owner recorded.
 */
export function BillPaymentList({
  bill,
  viewer,
  onChanged,
  allowRecord = true,
}: {
  bill: BillDetail;
  viewer: "owner" | "tenant" | "admin";
  onChanged: () => void;
  /** Pages that already have their own "record payment" form turn this off. */
  allowRecord?: boolean;
}) {
  const t = useTranslations("billing.payList");
  const fmt = useFormat();
  const [reason, setReason] = useState<ReasonAction>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const done = async (message: string) => {
    toast.success(message);
    onChanged();
  };
  const confirm = useMutation({
    mutationFn: (id: string) => confirmBillingPayment(id),
    onSuccess: () => done(t("confirmedToast")),
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const acknowledge = useMutation({
    mutationFn: (id: string) => acknowledgeBillingPayment(id, { decision: "ACKNOWLEDGE" }),
    onSuccess: () => done(t("acknowledgedToast")),
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const payments = bill.payments;
  const open = ["ISSUED", "OVERDUE"].includes(bill.status);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{t("title")}</h3>
        {viewer === "owner" &&
          allowRecord &&
          open &&
          billReportableAmount(bill, { reservePending: false }) > 0 && (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setRecordOpen(true)}
              leftIcon={<Plus className="size-4" />}
            >
              {t("record")}
            </Button>
          )}
      </div>
      {payments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">
          {t("empty")}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {payments.map((payment) => {
            const tenantMustAnswer =
              viewer === "tenant" &&
              payment.source === "OWNER_RECORD" &&
              payment.status === "CONFIRMED" &&
              payment.tenant_ack_status === "PENDING";
            return (
              <li
                key={payment.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-slate-900">
                      {fmt.vnd(billingNumber(payment.amount))}
                    </span>
                    <PaymentStatusBadge status={payment.status} />
                    <PaymentSourceBadge source={payment.source} provider={payment.provider} />
                    {payment.source === "OWNER_RECORD" && payment.status === "CONFIRMED" && (
                      <TenantAckBadge
                        status={payment.tenant_ack_status}
                        confirmedAt={payment.confirmed_at}
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <MethodLabel method={payment.method} />
                    <span>{fmt.dateTime(payment.confirmed_at ?? payment.created_at)}</span>
                    {payment.receipt_number && (
                      <span className="font-mono">{payment.receipt_number}</span>
                    )}
                  </div>
                  {payment.note && <p className="text-xs text-slate-600">{payment.note}</p>}
                  {payment.rejection_reason && (
                    <p className="text-xs text-rose-700">
                      {t("reason", { reason: payment.rejection_reason })}
                    </p>
                  )}
                  {payment.tenant_ack_status === "DISPUTED" && payment.tenant_ack_note && (
                    <p className="text-xs text-rose-700">
                      {t("disputeNote", { note: payment.tenant_ack_note })}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {payment.receipt_number && payment.status === "CONFIRMED" && (
                    <Link
                      href={`/print/receipts/${payment.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#123b70]"
                    >
                      <FileText className="size-3.5" aria-hidden /> {t("receipt")}
                    </Link>
                  )}
                  {viewer === "owner" && payment.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setReason({ kind: "reject", payment })}
                        leftIcon={<X className="size-3.5" />}
                      >
                        {t("reject")}
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full"
                        disabled={confirm.isPending}
                        onClick={() => confirm.mutate(payment.id)}
                        leftIcon={<Check className="size-3.5" />}
                      >
                        {t("confirm")}
                      </Button>
                    </>
                  )}
                  {viewer === "owner" &&
                    payment.source === "OWNER_RECORD" &&
                    payment.status === "CONFIRMED" &&
                    payment.tenant_ack_status !== "ACKNOWLEDGED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setReason({ kind: "withdraw", payment })}
                        leftIcon={<Undo2 className="size-3.5" />}
                      >
                        {t("withdraw")}
                      </Button>
                    )}
                  {tenantMustAnswer && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setReason({ kind: "dispute", payment })}
                        leftIcon={<ShieldAlert className="size-3.5" />}
                      >
                        {t("dispute")}
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full"
                        disabled={acknowledge.isPending}
                        onClick={() => acknowledge.mutate(payment.id)}
                        leftIcon={<BadgeCheck className="size-3.5" />}
                      >
                        {t("acknowledge")}
                      </Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ReasonDialog
        action={reason}
        onClose={() => setReason(null)}
        onDone={(message) => {
          setReason(null);
          void done(message);
        }}
      />
      {viewer === "owner" && (
        <RecordPaymentDialog
          open={recordOpen}
          bill={bill}
          onClose={() => setRecordOpen(false)}
          onDone={() => {
            setRecordOpen(false);
            void done(t("recordedToast"));
          }}
        />
      )}
    </div>
  );
}

function ReasonDialog({
  action,
  onClose,
  onDone,
}: {
  action: ReasonAction;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const t = useTranslations("billing.payList");
  const [text, setText] = useState("");
  const submit = useMutation({
    mutationFn: () => {
      const id = action!.payment.id;
      if (action!.kind === "reject") return rejectBillingPayment(id, text.trim());
      if (action!.kind === "withdraw") return withdrawBillingPayment(id, text.trim());
      return acknowledgeBillingPayment(id, { decision: "DISPUTE", note: text.trim() });
    },
    onSuccess: () => {
      const kind = action!.kind;
      setText("");
      onDone(t(`${kind}Toast`));
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  return (
    <Dialog open={Boolean(action)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{action ? t(`${action.kind}Title`) : ""}</DialogTitle>
          <DialogDescription>{action ? t(`${action.kind}Description`) : ""}</DialogDescription>
        </DialogHeader>
        <Textarea
          label={`${t("reasonLabel")} *`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder={action ? t(`${action.kind}Placeholder`) : ""}
        />
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            className="rounded-full"
            disabled={text.trim().length < 5 || submit.isPending}
            onClick={() => submit.mutate()}
          >
            {t("submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RecordPaymentDialog({
  open,
  bill,
  onClose,
  onDone,
}: {
  open: boolean;
  bill: BillDetail;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("billing.payList");
  const fmt = useFormat();
  const max = billReportableAmount(bill, { reservePending: false });
  const [amount, setAmount] = useState(max);
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [key] = useState(() => crypto.randomUUID());
  const submit = useMutation({
    mutationFn: () =>
      reportBillingPayment(bill.id, {
        amount,
        method,
        idempotency_key: `${key}-${amount}-${method}`,
        ...(note.trim() ? { note: note.trim() } : {}),
      }),
    onSuccess: onDone,
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("recordTitle")}</DialogTitle>
          <DialogDescription>{t("recordDescription")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("method")}>
            {(["CASH", "BANK_TRANSFER"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={method === value}
                onClick={() => setMethod(value)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${method === value ? "border-[#123b70] bg-[#123b70] text-white" : "border-slate-200 text-slate-700 hover:border-slate-300"}`}
              >
                <Banknote className="size-4" aria-hidden />
                {t(`methods.${value}`)}
              </button>
            ))}
          </div>
          <FormattedNumberInput
            label={`${t("amount")} *`}
            value={amount}
            onValueChange={(value) => setAmount(Math.min(value ?? 0, max))}
            min={1}
            max={max}
            step={100_000}
            suffix="₫"
          />
          <p className="-mt-2 text-xs text-slate-500">
            {t("remaining", { amount: fmt.vnd(max) })}
          </p>
          <Textarea
            label={t("note")}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            maxLength={1000}
          />
          <p className="rounded-xl bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-900">
            {t("ackNotice")}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            className="rounded-full"
            disabled={amount <= 0 || submit.isPending}
            onClick={() => submit.mutate()}
          >
            {t("recordSubmit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
