"use client";

import { use, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CircleDollarSign,
  FileX2,
  Plus,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import type { BadgeVariant } from "@/components/ui/badge";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  billPendingReportAmount,
  billReportableAmount,
  billingNumber,
  billingQueryKeys,
  confirmBillingPayment,
  formatBillingPeriod,
  getBillingBill,
  issueBillingBill,
  qrImageUrl,
  reissueBillingStatement,
  reportBillingPayment,
  rejectBillingPayment,
  reviewBillingDraft,
  updateBillingDraft,
  voidBillingStatement,
  type BillDetail,
  type BillItem,
} from "@/lib/api/billing";

interface DraftLine {
  item_type: BillItem["item_type"];
  description: string;
  quantity: string;
  unit_price: string;
}

interface DraftEditorState {
  billId: string;
  billVersion: number;
  dueDate: string;
  items: DraftLine[];
}

const VARIANTS: Record<BillDetail["status"], BadgeVariant> = {
  DRAFT: "default",
  ISSUED: "warning",
  OVERDUE: "danger",
  PAID: "success",
  CANCELLED: "secondary",
};

function toDraftLines(items: BillItem[]): DraftLine[] {
  return items.map((item) => ({
    item_type: item.item_type,
    description: item.description,
    quantity: String(item.quantity),
    unit_price: String(item.unit_price),
  }));
}

export default function BillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.toast");
  const fmt = useFormat();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isSupportAdmin = user?.roles?.includes("admin");
  const canManage =
    !isSupportAdmin &&
    Boolean(user?.roles?.some((role) => role === "owner" || role === "staff"));
  const [draftEditor, setDraftEditor] = useState<DraftEditorState | null>(null);
  const [paymentAmountOverride, setPaymentAmountOverride] = useState<{
    billId: string;
    value: string;
  } | null>(null);
  const [paymentNote, setPaymentNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"BANK_TRANSFER" | "CASH" | "OTHER">(
    "BANK_TRANSFER",
  );
  const [voidReason, setVoidReason] = useState("");
  // formatBillingPeriod takes the generic translate signature; next-intl's t
  // narrows interpolation values, so adapt narrowly here.
  const tForLib = (key: string, values?: Record<string, unknown>): string =>
    t(key, values as Record<string, string | number | Date>);

  const ITEM_TYPES = [
    { value: "RENT" as const, label: t("itemType.RENT") },
    { value: "ELECTRICITY" as const, label: t("itemType.ELECTRICITY") },
    { value: "WATER" as const, label: t("itemType.WATER") },
    { value: "SERVICE" as const, label: t("itemType.SERVICE") },
    { value: "SURCHARGE" as const, label: t("itemType.SURCHARGE") },
    { value: "DISCOUNT" as const, label: t("itemType.DISCOUNT") },
  ];

  const query = useQuery({
    queryKey: billingQueryKeys.bill(id),
    queryFn: ({ signal }) => getBillingBill(id, signal),
  });
  const bill = query.data?.data ?? null;

  const draftItems = bill
    ? draftEditor?.billId === id && draftEditor.billVersion === bill.version
      ? draftEditor.items
      : toDraftLines(bill.items)
    : [];
  const dueDate = bill
    ? draftEditor?.billId === id && draftEditor.billVersion === bill.version
      ? draftEditor.dueDate
      : bill.due_date.slice(0, 10)
    : "";
  // D-B06-02: a tenant report must not prefill above what is still reportable
  // after PENDING reports reserved part of the balance; manager receipts skip
  // the pending reservation.
  const reportable = bill ? billReportableAmount(bill, { reservePending: !canManage }) : 0;
  const paymentAmount =
    paymentAmountOverride?.billId === id
      ? paymentAmountOverride.value
      : bill
        ? String(reportable)
        : "";
  const updateDraftItems = (update: (items: DraftLine[]) => DraftLine[]) => {
    if (!bill) return;
    setDraftEditor((current) => {
      const isCurrentBillVersion =
        current?.billId === id && current.billVersion === bill.version;
      const currentItems = isCurrentBillVersion ? current.items : toDraftLines(bill.items);
      const currentDueDate = isCurrentBillVersion
        ? current.dueDate
        : bill.due_date.slice(0, 10);
      return {
        billId: id,
        billVersion: bill.version,
        dueDate: currentDueDate,
        items: update(currentItems),
      };
    });
  };
  const updateDueDate = (value: string) => {
    if (!bill) return;
    setDraftEditor((current) => ({
      billId: id,
      billVersion: bill.version,
      dueDate: value,
      items:
        current?.billId === id && current.billVersion === bill.version
          ? current.items
          : toDraftLines(bill.items),
    }));
  };

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.bill(id) }),
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.bills }),
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.payments }),
    ]);
  };
  const actionMutation = useMutation({
    mutationFn: async (action: "review" | "issue" | "reissue") => {
      if (!bill) throw new Error(t("toast.billNotFound"));
      if (action === "review") return reviewBillingDraft(id, bill.version);
      if (action === "issue") return issueBillingBill(id, bill.version);
      return reissueBillingStatement(id);
    },
    onSuccess: async (_response, action) => {
      toast.success(
        action === "review"
          ? tToast("reviewed")
          : action === "issue"
            ? tToast("issued")
            : tToast("reissued"),
      );
      await refresh();
    },
    onError: (error) => toast.apiError(error, tToast("lifecycleError")),
  });
  const saveDraft = useMutation({
    mutationFn: () => {
      if (!bill) throw new Error(t("toast.billNotFound"));
      return updateBillingDraft(id, {
        version: bill.version,
        due_date: dueDate,
        items: draftItems.map((item) => ({
          item_type: item.item_type,
          description: item.description,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
        })),
      });
    },
    onSuccess: async () => {
      setDraftEditor(null);
      toast.success(tToast("draftSaved"));
      await refresh();
    },
    onError: (error) => toast.apiError(error, tToast("draftError")),
  });
  const submitPayment = useMutation({
    mutationFn: () =>
      reportBillingPayment(id, {
        amount: Number(paymentAmount),
        method: canManage ? paymentMethod : "BANK_TRANSFER",
        ...(paymentNote.trim() ? { note: paymentNote.trim() } : {}),
        idempotency_key: globalThis.crypto.randomUUID(),
      }),
    onSuccess: async () => {
      toast.success(canManage ? tToast("paymentRecorded") : tToast("paymentReported"));
      setPaymentNote("");
      setPaymentAmountOverride(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, tToast("paymentError")),
  });
  const confirmPayment = useMutation({
    mutationFn: confirmBillingPayment,
    onSuccess: async () => {
      toast.success(tToast("confirmReceived"));
      await refresh();
    },
    onError: (error) => toast.apiError(error, tToast("confirmError")),
  });
  const voidStatement = useMutation({
    mutationFn: () =>
      bill?.invoice
        ? voidBillingStatement(bill.invoice.id, voidReason)
        : Promise.reject(new Error(t("toast.noIssuedStatement"))),
    onSuccess: async () => {
      toast.success(tToast("voided"));
      setVoidReason("");
      await refresh();
    },
    onError: (error) => toast.apiError(error, tToast("voidError")),
  });

  const qr = useMemo(() => (bill ? qrImageUrl(bill) : null), [bill]);
  if (query.isLoading) return <div className="h-80 animate-pulse rounded-xl bg-gray-100" />;
  if (query.isError || !bill)
    return (
      <div role="alert" className="rounded-xl border bg-white p-8 text-sm text-red-700">
        {t("billDetail.loadError")}
      </div>
    );

  const remaining = billingNumber(bill.remaining_amount);
  const paid = billingNumber(bill.paid_amount);
  const editable = canManage && bill.status === "DRAFT";
  const pendingPayments = bill.payments.filter((payment) => payment.status === "PENDING");
  const totalDraft = draftItems.reduce((sum, item) => {
    const amount = Number(item.quantity) * Number(item.unit_price);
    return sum + (item.item_type === "DISCOUNT" ? -amount : amount);
  }, 0);
  const hasAttention = bill.items.some((item) => item.metadata?.needs_attention === true);
  const activeStatement = bill.invoice?.status === "ISSUED";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("billDetail.title", { code: bill.bill_code })}
        description={t("billDetail.subtitle", {
          period: formatBillingPeriod(bill.period, tForLib),
          room: bill.room_name,
          property: bill.property_name,
        })}
        actions={
          <div className="flex gap-2">
            <Link href={pathname.startsWith("/tenant/") ? "/tenant/bills" : "/bills"}>
              <Button variant="outline" leftIcon={<ArrowLeft />}>
                {t("billDetail.backToList")}
              </Button>
            </Link>
            <Button variant="ghost" leftIcon={<RefreshCw />} onClick={() => query.refetch()}>
              {t("billDetail.reload")}
            </Button>
          </div>
        }
      />

      <section className="grid gap-4 md:grid-cols-4">
        <Stat
          label={t("billDetail.statStatus")}
          value={<Badge variant={VARIANTS[bill.status]}>{t(`status.${bill.status}`)}</Badge>}
        />
        <Stat
          label={t("billDetail.statTotal")}
          value={fmt.vnd(billingNumber(bill.total_amount))}
        />
        <Stat
          label={
            isSupportAdmin || canManage
              ? t("billDetail.statPaidIn")
              : t("billDetail.statPaidOut")
          }
          value={fmt.vnd(paid)}
        />
        <Stat
          label={
            isSupportAdmin || canManage
              ? t("billDetail.statRemainingIn")
              : t("billDetail.statRemainingOut")
          }
          value={fmt.vnd(remaining)}
        />
      </section>

      {hasAttention && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          {t("billDetail.attentionNotice")}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("billDetail.itemsTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              {editable ? (
                <div className="flex flex-col gap-3">
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Plus />}
                      onClick={() =>
                        updateDraftItems((items) => [
                          ...items,
                          {
                            item_type: "SERVICE",
                            description: "",
                            quantity: "1",
                            unit_price: "0",
                          },
                        ])
                      }
                    >
                      {t("billDetail.addItem")}
                    </Button>
                  </div>
                  {draftItems.map((item, index) => (
                    <div
                      key={`${index}-${item.item_type}`}
                      className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[150px_minmax(120px,1fr)_100px_140px_36px]"
                    >
                      <Select
                        options={ITEM_TYPES}
                        value={item.item_type}
                        onValueChange={(value) =>
                          updateDraftItems((items) =>
                            items.map((line, i) =>
                              i === index
                                ? { ...line, item_type: value as DraftLine["item_type"] }
                                : line,
                            ),
                          )
                        }
                      />
                      <input
                        aria-label={t("billDetail.aria.feeDescription")}
                        className="rounded-md border px-3 py-2 text-sm"
                        value={item.description}
                        onChange={(event) =>
                          updateDraftItems((items) =>
                            items.map((line, i) =>
                              i === index
                                ? { ...line, description: event.target.value }
                                : line,
                            ),
                          )
                        }
                      />
                      <input
                        aria-label={t("billDetail.aria.quantity")}
                        className="rounded-md border px-2 py-2 text-right text-sm"
                        type="number"
                        min="0"
                        step="0.001"
                        value={item.quantity}
                        onChange={(event) =>
                          updateDraftItems((items) =>
                            items.map((line, i) =>
                              i === index ? { ...line, quantity: event.target.value } : line,
                            ),
                          )
                        }
                      />
                      <FormattedNumberInput
                        aria-label={t("billDetail.aria.unitPrice")}
                        min={0}
                        step={1_000}
                        suffix="₫"
                        className="text-right"
                        value={item.unit_price === "" ? undefined : Number(item.unit_price)}
                        onValueChange={(value) =>
                          updateDraftItems((items) =>
                            items.map((line, i) =>
                              i === index
                                ? { ...line, unit_price: value?.toString() ?? "" }
                                : line,
                            ),
                          )
                        }
                      />
                      <button
                        type="button"
                        aria-label={t("billDetail.aria.removeItem")}
                        className="text-gray-500 hover:text-red-600"
                        onClick={() =>
                          updateDraftItems((items) => items.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 className="mx-auto h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <label className="flex flex-col gap-1.5 text-sm font-medium">
                    {t("common.dueDate")}
                    <input
                      className="h-10 max-w-56 rounded-md border px-3"
                      type="date"
                      value={dueDate}
                      onChange={(event) => updateDueDate(event.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                    <strong>
                      {t("billDetail.draftTotal", { total: fmt.vnd(totalDraft) })}
                    </strong>
                    <Button
                      leftIcon={<Save />}
                      loading={saveDraft.isPending}
                      disabled={!draftItems.length || totalDraft <= 0 || !dueDate}
                      onClick={() => saveDraft.mutate()}
                    >
                      {t("billDetail.saveDraftCta")}
                    </Button>
                  </div>
                  {!bill.reviewed_at && (
                    <Button
                      variant="outline"
                      leftIcon={<Check />}
                      loading={actionMutation.isPending}
                      disabled={hasAttention}
                      onClick={() => actionMutation.mutate("review")}
                    >
                      {t("billDetail.reviewCta")}
                    </Button>
                  )}
                  {bill.reviewed_at && (
                    <Button
                      leftIcon={<Send />}
                      loading={actionMutation.isPending}
                      onClick={() => actionMutation.mutate("issue")}
                    >
                      {t("billDetail.issueCta")}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs text-gray-500 uppercase">
                        <th className="py-2">{t("billDetail.colItem")}</th>
                        <th className="py-2 text-right">{t("billDetail.colQuantity")}</th>
                        <th className="py-2 text-right">{t("billDetail.colUnitPrice")}</th>
                        <th className="py-2 text-right">{t("billDetail.colAmount")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {bill.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3">
                            {item.description}
                            {item.metadata?.needs_attention === true && (
                              <span className="ml-2 text-xs text-amber-700">
                                {t("billDetail.needsReview")}
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">{fmt.number(item.quantity)}</td>
                          <td className="py-3 text-right">
                            {fmt.vnd(billingNumber(item.unit_price))}
                          </td>
                          <td className="py-3 text-right font-medium">
                            {fmt.vnd(billingNumber(item.amount))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t">
                        <td colSpan={3} className="py-3 text-right font-semibold">
                          {t("billDetail.grandTotal")}
                        </td>
                        <td className="py-3 text-right text-lg font-bold text-blue-700">
                          {fmt.vnd(billingNumber(bill.total_amount))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-sm text-gray-600">
                <span>
                  {t("billDetail.periodLabel", {
                    period: formatBillingPeriod(bill.period, tForLib),
                  })}
                </span>
                <span>{t("billDetail.dueLabel", { date: fmt.date(bill.due_date) })}</span>
                <span>
                  {t("billDetail.issuedLabel", {
                    date: bill.issued_at
                      ? fmt.date(bill.issued_at)
                      : t("billDetail.notIssued"),
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          {bill.invoice && (
            <Card>
              <CardHeader>
                <CardTitle>{t("billDetail.statementTitle")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm">{bill.invoice.invoice_number}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {bill.invoice.document_type === "RENT_STATEMENT"
                      ? t("billDetail.rentStatementNote")
                      : bill.invoice.document_type}
                  </p>
                  <Badge variant={bill.invoice.status === "ISSUED" ? "success" : "secondary"}>
                    {bill.invoice.status === "ISSUED"
                      ? t("billDetail.statementActive")
                      : t("billDetail.statementVoided")}
                  </Badge>
                </div>
                {canManage && bill.invoice.status === "VOIDED" && (
                  <Button
                    variant="outline"
                    loading={actionMutation.isPending}
                    onClick={() => actionMutation.mutate("reissue")}
                  >
                    {t("billDetail.reissueCta")}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t("billDetail.historyTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col divide-y">
                {bill.payments.length === 0 && (
                  <p className="py-3 text-sm text-gray-500">{t("billDetail.noPayments")}</p>
                )}
                {bill.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-wrap items-start justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {fmt.vnd(billingNumber(payment.amount))} ·{" "}
                        {t(`paymentMethod.${payment.method}`)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {payment.note || t("billDetail.noNote")} ·{" "}
                        {payment.confirmed_at
                          ? fmt.date(payment.confirmed_at)
                          : payment.status === "FAILED"
                            ? t("billDetail.failedBadge")
                            : t("paymentStatus.PENDING")}
                      </p>
                      {payment.rejection_reason && (
                        <p className="mt-1 text-sm text-red-700">
                          {t("billDetail.rejectionReason", {
                            reason: payment.rejection_reason,
                          })}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge
                        variant={
                          payment.status === "CONFIRMED"
                            ? "success"
                            : payment.status === "PENDING"
                              ? "warning"
                              : payment.status === "FAILED"
                                ? "danger"
                                : "secondary"
                        }
                      >
                        {payment.status === "CONFIRMED"
                          ? t("paymentStatus.CONFIRMED")
                          : payment.status === "PENDING"
                            ? t("billDetail.pendingBadge")
                            : payment.status === "FAILED"
                              ? t("billDetail.failedBadge")
                              : payment.status}
                      </Badge>
                      {canManage && payment.status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            leftIcon={<Check />}
                            loading={confirmPayment.isPending}
                            onClick={() => confirmPayment.mutate(payment.id)}
                          >
                            {t("billDetail.confirmReceivedCta")}
                          </Button>
                          <RejectPaymentAction billId={id} paymentId={payment.id} />
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {!isSupportAdmin &&
            bill.status !== "DRAFT" &&
            bill.status !== "PAID" &&
            bill.status !== "CANCELLED" && (
              // #report: the tenant dashboard "Báo đã chuyển khoản" link lands here.
              <Card id="report" className="scroll-mt-24">
                <CardHeader>
                  <CardTitle>
                    {canManage
                      ? t("billDetail.managePayTitle")
                      : t("billDetail.tenantPayTitle")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!canManage && qr && (
                    <div className="mb-4 rounded-lg border p-3">
                      {pendingPayments.length > 0 ? (
                        <p className="mb-2 rounded-md bg-amber-50 p-2 text-xs leading-5 text-amber-800">
                          {t("billDetail.qrPendingReserve", {
                            pending: fmt.vnd(billPendingReportAmount(bill)),
                            reportable: fmt.vnd(reportable),
                          })}
                        </p>
                      ) : null}
                      <img
                        src={qr}
                        alt={t("billDetail.qrAlt")}
                        className="mx-auto h-auto w-56"
                      />
                      <p className="mt-2 text-xs leading-5 text-gray-600">
                        {t("billDetail.qrNote")}
                      </p>
                    </div>
                  )}
                  {!canManage && !bill.bank_transfer && (
                    <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                      {t("billDetail.noBankInfo")}
                    </p>
                  )}
                  <div className="flex flex-col gap-4">
                    {canManage && (
                      <Select
                        label={t("billDetail.methodLabel")}
                        options={[
                          {
                            value: "BANK_TRANSFER",
                            label: t("billDetail.methodOption.BANK_TRANSFER"),
                          },
                          { value: "CASH", label: t("billDetail.methodOption.CASH") },
                          { value: "OTHER", label: t("billDetail.methodOption.OTHER") },
                        ]}
                        value={paymentMethod}
                        onValueChange={(value) =>
                          setPaymentMethod(value as typeof paymentMethod)
                        }
                      />
                    )}
                    <FormattedNumberInput
                      label={t("billDetail.amountLabel")}
                      min={1}
                      max={canManage ? remaining : reportable}
                      step={1_000}
                      suffix="₫"
                      value={paymentAmount === "" ? undefined : Number(paymentAmount)}
                      onValueChange={(value) =>
                        setPaymentAmountOverride({
                          billId: id,
                          value: value?.toString() ?? "",
                        })
                      }
                    />
                    {!canManage && pendingPayments.length > 0 ? (
                      <p className="text-xs leading-5 text-amber-700" role="status">
                        {t("billDetail.pendingReports", {
                          count: pendingPayments.length,
                          max: fmt.vnd(reportable),
                        })}
                      </p>
                    ) : null}
                    <label className="flex flex-col gap-1.5 text-sm font-medium">
                      {t("billDetail.noteLabel")}
                      <input
                        className="h-10 rounded-md border px-3"
                        maxLength={1000}
                        value={paymentNote}
                        onChange={(event) => setPaymentNote(event.target.value)}
                        placeholder={
                          canManage
                            ? t("billDetail.notePlaceholderManager")
                            : t("billDetail.notePlaceholderTenant")
                        }
                      />
                    </label>
                    <Button
                      leftIcon={<CircleDollarSign />}
                      loading={submitPayment.isPending}
                      disabled={
                        !Number.isSafeInteger(Number(paymentAmount)) ||
                        Number(paymentAmount) <= 0 ||
                        Number(paymentAmount) > (canManage ? remaining : reportable) ||
                        (!canManage && !bill.bank_transfer)
                      }
                      onClick={() => submitPayment.mutate()}
                    >
                      {canManage ? t("billDetail.payRecordCta") : t("billDetail.payReportCta")}
                    </Button>
                    {!canManage && (
                      <p className="text-xs leading-5 text-gray-500">
                        {t("billDetail.reportHint")}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

          {canManage && activeStatement && paid === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("billDetail.voidTitle")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  {t("billDetail.reasonLabel")}
                  <input
                    className="h-10 rounded-md border px-3"
                    minLength={5}
                    maxLength={1000}
                    value={voidReason}
                    onChange={(event) => setVoidReason(event.target.value)}
                    placeholder={t("billDetail.voidReasonPlaceholder")}
                  />
                </label>
                <Button
                  variant="danger"
                  leftIcon={<FileX2 />}
                  loading={voidStatement.isPending}
                  disabled={voidReason.trim().length < 5}
                  onClick={() => voidStatement.mutate()}
                >
                  {t("billDetail.voidCta")}
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t("billDetail.infoTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <Info label={t("billDetail.codeLabel")} value={bill.bill_code} />
              <Info label={t("billDetail.roomLabel")} value={bill.room_name} />
              <Info label={t("billDetail.propertyLabel")} value={bill.property_name} />
              <Info label={t("billDetail.residentLabel")} value={bill.resident_name} />
              <Info label={t("billDetail.createdAtLabel")} value={fmt.date(bill.created_at)} />
              <Info
                label={t("billDetail.confirmedTxLabel")}
                value={`${bill.payments.filter((payment) => payment.status === "CONFIRMED").length}`}
              />
              <Info
                label={
                  isSupportAdmin || canManage
                    ? t("billDetail.pendingTxManage")
                    : t("billDetail.pendingTxTenant")
                }
                value={`${pendingPayments.length}`}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <div className="mt-2 text-lg font-semibold">{value}</div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function RejectPaymentAction({ billId, paymentId }: { billId: string; paymentId: string }) {
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.toast");
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const reject = useMutation({
    mutationFn: () => rejectBillingPayment(paymentId, reason.trim()),
    onSuccess: async () => {
      toast.success(tToast("reportRejected"));
      setReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.bill(billId) }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.bills }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.payments }),
      ]);
    },
    onError: (error) => toast.apiError(error, tToast("reportRejectError")),
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        aria-label={t("billDetail.aria.rejectReason")}
        className="h-9 min-w-48 rounded-md border px-2 text-sm"
        minLength={5}
        maxLength={1000}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder={t("billDetail.rejectPlaceholder")}
      />
      <Button
        size="sm"
        variant="danger"
        loading={reject.isPending}
        disabled={reason.trim().length < 5}
        onClick={() => reject.mutate()}
      >
        {t("billDetail.rejectCta")}
      </Button>
    </div>
  );
}
