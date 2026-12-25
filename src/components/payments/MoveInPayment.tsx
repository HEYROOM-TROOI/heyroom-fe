"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CheckCircle2, Clock4, Plus, Send, Trash2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { BillPaymentList } from "@/components/payments/BillPaymentList";
import { VietQrPayCard } from "@/components/payments/VietQrPayCard";
import {
  billingNumber,
  billingQueryKeys,
  billReportableAmount,
  cancelMoveInBill,
  createMoveInBill,
  deferMoveInBill,
  getBillingBill,
  type BillDetail,
} from "@/lib/api/billing";
import { RENTALS_QUERY_KEY, type RentalProcess } from "@/lib/api/rentals";
import { vietnamDateString } from "@/lib/i18n/format";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

type Extra = {
  item_type: "SERVICE" | "SURCHARGE" | "DISCOUNT";
  description: string;
  amount: number;
};

/** Step "Thanh toán" of the rental process: deposit + first month rent before move-in. */
export function MoveInPayment({
  rental,
  viewer,
}: {
  rental: RentalProcess;
  viewer: "owner" | "tenant";
}) {
  const t = useTranslations("billing.moveIn");
  const summary = rental.move_in_bill;
  if (!summary) {
    if (viewer === "tenant" || !rental.contract)
      return <p className="text-sm text-slate-600">{t("tenantWaiting")}</p>;
    return <MoveInComposer rental={rental} />;
  }
  return <MoveInBillView billId={summary.id} viewer={viewer} />;
}

function useRefreshAll(billId?: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: RENTALS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.payments }),
      billId
        ? queryClient.invalidateQueries({ queryKey: billingQueryKeys.bill(billId) })
        : Promise.resolve(),
    ]);
  };
}

function MoveInComposer({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("billing.moveIn");
  const fmt = useFormat();
  const refresh = useRefreshAll();
  const today = vietnamDateString();
  const start = rental.contract!.start_date;
  const [dueDate, setDueDate] = useState(start > today ? start : today);
  const [extras, setExtras] = useState<Extra[]>([]);
  const base = rental.move_in_preview ?? [];
  const total =
    base.reduce((sum, line) => sum + line.amount, 0) +
    extras.reduce(
      (sum, line) => sum + (line.item_type === "DISCOUNT" ? -line.amount : line.amount),
      0,
    );
  const send = useMutation({
    mutationFn: () =>
      createMoveInBill(rental.contract!.id, {
        due_date: dueDate,
        extra_items: extras.filter(
          (line) => line.description.trim().length >= 2 && line.amount > 0,
        ),
      }),
    onSuccess: async () => {
      toast.success(t("sentToast"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const update = (index: number, patch: Partial<Extra>) =>
    setExtras((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const extrasValid = extras.every(
    (line) => line.description.trim().length >= 2 && line.amount > 0,
  );

  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-slate-600">{t("composerIntro")}</p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-slate-100">
            {base.map((line) => (
              <tr key={line.item_type}>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{t(`lines.${line.item_type}`)}</p>
                  <p className="text-xs text-slate-500">{line.description}</p>
                </td>
                <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-slate-900">
                  {fmt.vnd(line.amount)}
                </td>
              </tr>
            ))}
            {extras.map((line, index) => (
              <tr key={index} className="bg-slate-50/60">
                <td className="px-4 py-3" colSpan={2}>
                  <div className="grid items-end gap-2 sm:grid-cols-[150px_1fr_160px_auto]">
                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                      {t("lineType")}
                      <select
                        value={line.item_type}
                        onChange={(event) =>
                          update(index, {
                            item_type: event.target.value as Extra["item_type"],
                          })
                        }
                        className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                      >
                        {(["SERVICE", "SURCHARGE", "DISCOUNT"] as const).map((type) => (
                          <option key={type} value={type}>
                            {t(`lines.${type}`)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Input
                      label={t("lineDescription")}
                      value={line.description}
                      placeholder={t("lineDescriptionPlaceholder")}
                      onChange={(event) => update(index, { description: event.target.value })}
                    />
                    <FormattedNumberInput
                      label={t("lineAmount")}
                      value={line.amount}
                      onValueChange={(value) => update(index, { amount: value ?? 0 })}
                      min={0}
                      step={50_000}
                      suffix="₫"
                    />
                    <button
                      type="button"
                      onClick={() => setExtras((rows) => rows.filter((_, i) => i !== index))}
                      className="mb-1 rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={t("removeLine")}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-[#f2f6fc]">
              <td className="px-4 py-3 font-semibold text-slate-900">{t("total")}</td>
              <td className="px-4 py-3 text-right text-lg font-bold whitespace-nowrap text-[#123b70]">
                {fmt.vnd(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <button
          type="button"
          onClick={() =>
            setExtras((rows) => [
              ...rows,
              { item_type: "SERVICE", description: "", amount: 0 },
            ])
          }
          disabled={extras.length >= 10}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15] disabled:opacity-50"
        >
          <Plus className="size-4" aria-hidden /> {t("addLine")}
        </button>
        <div className="w-full sm:w-56">
          <Input
            id="move-in-due"
            type="date"
            label={t("dueDate")}
            min={today}
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </div>
      </div>
      <p className="text-xs leading-5 text-slate-500">{t("lockNotice")}</p>
      <div className="flex justify-end">
        <Button
          className="h-11 rounded-full"
          disabled={!extrasValid || total <= 0 || !dueDate || send.isPending}
          onClick={() => send.mutate()}
          leftIcon={<Send className="size-4" />}
        >
          {t("send")}
        </Button>
      </div>
    </div>
  );
}

function MoveInBillView({ billId, viewer }: { billId: string; viewer: "owner" | "tenant" }) {
  const t = useTranslations("billing.moveIn");
  const fmt = useFormat();
  const refresh = useRefreshAll(billId);
  const [deferOpen, setDeferOpen] = useState(false);
  const query = useQuery({
    queryKey: billingQueryKeys.bill(billId),
    queryFn: ({ signal }) => getBillingBill(billId, signal),
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
  const cancel = useMutation({
    mutationFn: () => cancelMoveInBill(billId),
    onSuccess: async () => {
      toast.success(t("cancelledToast"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const bill = query.data?.data;
  if (query.isLoading) return <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />;
  if (!bill) return <p className="text-sm text-rose-700">{t("loadError")}</p>;
  const total = billingNumber(bill.total_amount);
  const paid = billingNumber(bill.paid_amount);
  const remaining = billingNumber(bill.remaining_amount);
  const pending = bill.payments.filter((payment) => payment.status === "PENDING");
  const percent = total > 0 ? Math.round((paid / total) * 100) : 0;
  const paidInFull = bill.status === "PAID";
  const canTenantPay =
    viewer === "tenant" &&
    !paidInFull &&
    billReportableAmount(bill, { reservePending: true }) > 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-[#f7f9fd] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div data-rumi="pay-amount" className="flex items-center gap-3">
            <span
              className={`flex size-11 items-center justify-center rounded-xl ${paidInFull ? "bg-emerald-50 text-emerald-600" : "bg-[#edf3fb] text-[#123b70]"}`}
            >
              {paidInFull ? (
                <CheckCircle2 className="size-6" aria-hidden />
              ) : (
                <Wallet className="size-5" aria-hidden />
              )}
            </span>
            <div>
              <p className="text-sm text-slate-500">
                {t("billTitle")} · <span className="font-mono">{bill.bill_code}</span>
              </p>
              <p className="text-xl font-bold text-slate-900">{fmt.vnd(total)}</p>
            </div>
          </div>
          <div className="text-sm sm:text-right">
            <p className="text-slate-500">{t("dueOn", { date: fmt.date(bill.due_date) })}</p>
            <p
              className={`font-semibold ${paidInFull ? "text-emerald-700" : remaining > 0 ? "text-[#b85e15]" : "text-slate-700"}`}
            >
              {paidInFull ? t("paidInFull") : t("remaining", { amount: fmt.vnd(remaining) })}
            </p>
          </div>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{t("paidSoFar", { amount: fmt.vnd(paid) })}</span>
          <span>{percent}%</span>
        </div>
        <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100 text-sm">
          {bill.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2">
              <span className="text-slate-600">{item.description}</span>
              <span className="font-medium whitespace-nowrap text-slate-900">
                {item.item_type === "DISCOUNT" ? "−" : ""}
                {fmt.vnd(billingNumber(item.amount))}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {bill.settlement_deferred_at && !paidInFull && (
        <p className="flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">
          <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t("deferredNotice", { reason: bill.settlement_deferred_reason ?? "" })}
        </p>
      )}
      {pending.length > 0 && (
        <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <Clock4 className="mt-0.5 size-4 shrink-0" aria-hidden />
          {viewer === "owner"
            ? t("pendingOwner", { count: pending.length })
            : t("pendingTenant")}
        </p>
      )}
      {canTenantPay &&
        (bill.bank_transfer ? (
          <VietQrPayCard bill={bill} onReported={() => void refresh()} />
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            {t("noBankAccount")}
          </p>
        ))}
      {viewer === "tenant" && !paidInFull && (
        <p className="text-xs text-slate-500">{t("cashHint")}</p>
      )}

      <BillPaymentList bill={bill} viewer={viewer} onChanged={() => void refresh()} />

      {viewer === "owner" && !paidInFull && (
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          {bill.payments.every((payment) => payment.status === "FAILED") && (
            <Button
              variant="outline"
              className="rounded-full"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
              leftIcon={<Trash2 className="size-4" />}
            >
              {t("cancel")}
            </Button>
          )}
          {!bill.settlement_deferred_at && (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setDeferOpen(true)}
              leftIcon={<CalendarClock className="size-4" />}
            >
              {t("defer")}
            </Button>
          )}
        </div>
      )}
      <DeferDialog
        open={deferOpen}
        bill={bill}
        onClose={() => setDeferOpen(false)}
        onDone={async () => {
          setDeferOpen(false);
          await refresh();
        }}
      />
    </div>
  );
}

function DeferDialog({
  open,
  bill,
  onClose,
  onDone,
}: {
  open: boolean;
  bill: BillDetail;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const t = useTranslations("billing.moveIn");
  const [reason, setReason] = useState("");
  const submit = useMutation({
    mutationFn: () => deferMoveInBill(bill.id, reason.trim()),
    onSuccess: async () => {
      toast.success(t("deferredToast"));
      setReason("");
      await onDone();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("deferTitle")}</DialogTitle>
          <DialogDescription>{t("deferDescription")}</DialogDescription>
        </DialogHeader>
        <Textarea
          label={`${t("deferReason")} *`}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder={t("deferPlaceholder")}
        />
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={onClose}>
            {t("close")}
          </Button>
          <Button
            className="rounded-full"
            disabled={reason.trim().length < 5 || submit.isPending}
            onClick={() => submit.mutate()}
          >
            {t("deferSubmit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
