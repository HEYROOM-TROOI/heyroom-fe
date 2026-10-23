"use client";

import { use, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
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
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  BILL_STATUS_LABELS,
  billingNumber,
  billingQueryKeys,
  confirmBillingPayment,
  getBillingBill,
  issueBillingBill,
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

const ITEM_TYPES: Array<{ value: DraftLine["item_type"]; label: string }> = [
  { value: "RENT", label: "Tiền thuê" },
  { value: "ELECTRICITY", label: "Điện" },
  { value: "WATER", label: "Nước" },
  { value: "SERVICE", label: "Dịch vụ" },
  { value: "SURCHARGE", label: "Khoản cộng" },
  { value: "DISCOUNT", label: "Giảm trừ" },
];

const VARIANTS: Record<BillDetail["status"], BadgeVariant> = {
  DRAFT: "default",
  ISSUED: "warning",
  OVERDUE: "danger",
  PAID: "success",
  CANCELLED: "secondary",
};

function qrImageUrl(bill: BillDetail): string | null {
  const transfer = bill.bank_transfer;
  if (!transfer) return null;
  const query = new URLSearchParams({
    amount: String(transfer.amount),
    addInfo: transfer.reference,
    accountName: transfer.bank_account_name,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(transfer.bank_bin)}-${encodeURIComponent(transfer.bank_account_number)}-compact2.png?${query.toString()}`;
}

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
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const canManage = Boolean(
    user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)),
  );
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
  const paymentAmount =
    paymentAmountOverride?.billId === id
      ? paymentAmountOverride.value
      : bill
        ? String(billingNumber(bill.remaining_amount))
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
      if (!bill) throw new Error("Không tìm thấy bảng kê");
      if (action === "review") return reviewBillingDraft(id, bill.version);
      if (action === "issue") return issueBillingBill(id, bill.version);
      return reissueBillingStatement(id);
    },
    onSuccess: async (_response, action) => {
      toast.success(
        action === "review"
          ? "Đã duyệt bảng kê."
          : action === "issue"
            ? "Đã phát hành bảng kê."
            : "Đã phát hành lại bảng kê.",
      );
      await refresh();
    },
    onError: (error) => toast.apiError(error, "Không thể cập nhật vòng đời bảng kê"),
  });
  const saveDraft = useMutation({
    mutationFn: () => {
      if (!bill) throw new Error("Không tìm thấy bảng kê");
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
      toast.success("Đã lưu bản nháp. Bảng kê cần được rà soát lại trước khi phát hành.");
      await refresh();
    },
    onError: (error) => toast.apiError(error, "Không thể lưu bản nháp"),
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
      toast.success(
        canManage
          ? "Đã ghi nhận khoản thu."
          : "Đã gửi thông tin chuyển khoản để chủ trọ xác nhận.",
      );
      setPaymentNote("");
      setPaymentAmountOverride(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, "Không thể ghi nhận thanh toán"),
  });
  const confirmPayment = useMutation({
    mutationFn: confirmBillingPayment,
    onSuccess: async () => {
      toast.success("Đã xác nhận đã nhận tiền.");
      await refresh();
    },
    onError: (error) => toast.apiError(error, "Không thể xác nhận khoản thu"),
  });
  const voidStatement = useMutation({
    mutationFn: () =>
      bill?.invoice
        ? voidBillingStatement(bill.invoice.id, voidReason)
        : Promise.reject(new Error("Không có bảng kê phát hành")),
    onSuccess: async () => {
      toast.success("Đã hủy bảng kê nội bộ với lý do lưu vết.");
      setVoidReason("");
      await refresh();
    },
    onError: (error) => toast.apiError(error, "Không thể hủy bảng kê"),
  });

  const qr = useMemo(() => (bill ? qrImageUrl(bill) : null), [bill]);
  if (query.isLoading) return <div className="h-80 animate-pulse rounded-xl bg-gray-100" />;
  if (query.isError || !bill)
    return (
      <div role="alert" className="rounded-xl border bg-white p-8 text-sm text-red-700">
        Không tải được bảng kê hoặc tài khoản hiện tại không có quyền xem.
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
        title={`Bảng kê ${bill.bill_code}`}
        description={`${formatBillingPeriodSafe(bill.period)} · Phòng ${bill.room_name} · ${bill.property_name}`}
        actions={
          <div className="flex gap-2">
            <Link href="/bills">
              <Button variant="outline" leftIcon={<ArrowLeft />}>
                Danh sách
              </Button>
            </Link>
            <Button variant="ghost" leftIcon={<RefreshCw />} onClick={() => query.refetch()}>
              Tải lại
            </Button>
          </div>
        }
      />

      <section className="grid gap-4 md:grid-cols-4">
        <Stat
          label="Trạng thái"
          value={
            <Badge variant={VARIANTS[bill.status]}>{BILL_STATUS_LABELS[bill.status]}</Badge>
          }
        />
        <Stat label="Tổng bảng kê" value={formatCurrency(billingNumber(bill.total_amount))} />
        <Stat label="Đã xác nhận thu" value={formatCurrency(paid)} />
        <Stat label="Còn phải thu" value={formatCurrency(remaining)} />
      </section>

      {hasAttention && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Có chỉ số công tơ hoặc đơn giá còn thiếu. Hãy bổ sung dòng phí chính xác, lưu nháp,
          sau đó mới duyệt và phát hành. Không tự hiểu dữ liệu thiếu là 0 đồng.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Chi tiết khoản phải trả</CardTitle>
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
                      Thêm dòng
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
                        aria-label="Diễn giải khoản phí"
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
                        aria-label="Số lượng"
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
                        aria-label="Đơn giá"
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
                        aria-label="Xóa dòng phí"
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
                    Hạn thanh toán
                    <input
                      className="h-10 max-w-56 rounded-md border px-3"
                      type="date"
                      value={dueDate}
                      onChange={(event) => updateDueDate(event.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                    <strong>Tổng nháp: {formatCurrency(totalDraft)}</strong>
                    <Button
                      leftIcon={<Save />}
                      loading={saveDraft.isPending}
                      disabled={!draftItems.length || totalDraft <= 0 || !dueDate}
                      onClick={() => saveDraft.mutate()}
                    >
                      Lưu nháp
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
                      Duyệt bảng kê
                    </Button>
                  )}
                  {bill.reviewed_at && (
                    <Button
                      leftIcon={<Send />}
                      loading={actionMutation.isPending}
                      onClick={() => actionMutation.mutate("issue")}
                    >
                      Phát hành cho người thuê
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs text-gray-500 uppercase">
                        <th className="py-2">Khoản</th>
                        <th className="py-2 text-right">Số lượng</th>
                        <th className="py-2 text-right">Đơn giá</th>
                        <th className="py-2 text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {bill.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3">
                            {item.description}
                            {item.metadata?.needs_attention === true && (
                              <span className="ml-2 text-xs text-amber-700">Cần rà soát</span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            {Number(item.quantity).toLocaleString("vi-VN")}
                          </td>
                          <td className="py-3 text-right">
                            {formatCurrency(billingNumber(item.unit_price))}
                          </td>
                          <td className="py-3 text-right font-medium">
                            {formatCurrency(billingNumber(item.amount))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t">
                        <td colSpan={3} className="py-3 text-right font-semibold">
                          Tổng bảng kê
                        </td>
                        <td className="py-3 text-right text-lg font-bold text-blue-700">
                          {formatCurrency(billingNumber(bill.total_amount))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-sm text-gray-600">
                <span>Kỳ: {formatBillingPeriodSafe(bill.period)}</span>
                <span>Hạn: {formatDate(bill.due_date)}</span>
                <span>
                  Phát hành: {bill.issued_at ? formatDate(bill.issued_at) : "Chưa phát hành"}
                </span>
              </div>
            </CardContent>
          </Card>

          {bill.invoice && (
            <Card>
              <CardHeader>
                <CardTitle>Bảng kê nội bộ</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm">{bill.invoice.invoice_number}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {bill.invoice.document_type === "RENT_STATEMENT"
                      ? "Thông báo/bảng kê tiền thuê, không phải hóa đơn điện tử thuế."
                      : bill.invoice.document_type}
                  </p>
                  <Badge variant={bill.invoice.status === "ISSUED" ? "success" : "secondary"}>
                    {bill.invoice.status === "ISSUED" ? "Đang hiệu lực" : "Đã hủy"}
                  </Badge>
                </div>
                {canManage && bill.invoice.status === "VOIDED" && (
                  <Button
                    variant="outline"
                    loading={actionMutation.isPending}
                    onClick={() => actionMutation.mutate("reissue")}
                  >
                    Phát hành lại bảng kê
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Lịch sử thanh toán</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col divide-y">
                {bill.payments.length === 0 && (
                  <p className="py-3 text-sm text-gray-500">Chưa có giao dịch.</p>
                )}
                {bill.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-wrap items-start justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {formatCurrency(billingNumber(payment.amount))} ·{" "}
                        {payment.method === "BANK_TRANSFER"
                          ? "Chuyển khoản"
                          : payment.method === "CASH"
                            ? "Tiền mặt"
                            : "Khác"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {payment.note || "Không có ghi chú"} ·{" "}
                        {payment.confirmed_at
                          ? formatDate(payment.confirmed_at)
                          : "Chờ xác nhận"}
                      </p>
                      {payment.rejection_reason && (
                        <p className="mt-1 text-sm text-red-700">
                          Lý do từ chối: {payment.rejection_reason}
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
                          ? "Đã xác nhận"
                          : payment.status === "PENDING"
                            ? "Đang chờ"
                            : payment.status === "FAILED"
                              ? "Đã từ chối"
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
                            Xác nhận đã nhận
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

        <div className="flex flex-col gap-6">
          {bill.status !== "DRAFT" &&
            bill.status !== "PAID" &&
            bill.status !== "CANCELLED" && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {canManage ? "Ghi nhận thanh toán" : "Thanh toán bảng kê"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!canManage && qr && (
                    <div className="mb-4 rounded-lg border p-3">
                      <img
                        src={qr}
                        alt="Mã VietQR cho khoản tiền thuê"
                        className="mx-auto h-auto w-56"
                      />
                      <p className="mt-2 text-xs leading-5 text-gray-600">
                        Mã QR được tải từ VietQR.io và chứa ngân hàng, số tài khoản, số tiền
                        cùng mã tham chiếu. Quét mã không đồng nghĩa với xác nhận đã trả; chủ
                        trọ cần đối chiếu tiền vào tài khoản.
                      </p>
                    </div>
                  )}
                  {!canManage && !bill.bank_transfer && (
                    <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                      Chủ trọ chưa cài thông tin chuyển khoản. Hãy liên hệ chủ trọ để biết cách
                      thanh toán.
                    </p>
                  )}
                  <div className="flex flex-col gap-4">
                    {canManage && (
                      <Select
                        label="Hình thức"
                        options={[
                          { value: "BANK_TRANSFER", label: "Chuyển khoản đã kiểm tra" },
                          { value: "CASH", label: "Tiền mặt đã nhận" },
                          { value: "OTHER", label: "Khác" },
                        ]}
                        value={paymentMethod}
                        onValueChange={(value) =>
                          setPaymentMethod(value as typeof paymentMethod)
                        }
                      />
                    )}
                    <FormattedNumberInput
                      label="Số tiền"
                      min={1}
                      max={remaining}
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
                    <label className="flex flex-col gap-1.5 text-sm font-medium">
                      Ghi chú
                      <input
                        className="h-10 rounded-md border px-3"
                        maxLength={1000}
                        value={paymentNote}
                        onChange={(event) => setPaymentNote(event.target.value)}
                        placeholder={
                          canManage
                            ? "Mã giao dịch / ghi chú thu tiền"
                            : "Nội dung hoặc thời điểm chuyển khoản"
                        }
                      />
                    </label>
                    <Button
                      leftIcon={<CircleDollarSign />}
                      loading={submitPayment.isPending}
                      disabled={
                        !Number.isSafeInteger(Number(paymentAmount)) ||
                        Number(paymentAmount) <= 0 ||
                        Number(paymentAmount) > remaining ||
                        (!canManage && !bill.bank_transfer)
                      }
                      onClick={() => submitPayment.mutate()}
                    >
                      {canManage ? "Ghi nhận đã thu" : "Tôi đã chuyển khoản"}
                    </Button>
                    {!canManage && (
                      <p className="text-xs leading-5 text-gray-500">
                        Báo chuyển khoản sẽ ở trạng thái chờ. Bảng kê chỉ được đánh dấu đã
                        thanh toán sau khi xác nhận đủ số tiền.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

          {canManage && activeStatement && paid === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Hủy bảng kê đã phát hành</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  Lý do
                  <input
                    className="h-10 rounded-md border px-3"
                    minLength={5}
                    maxLength={1000}
                    value={voidReason}
                    onChange={(event) => setVoidReason(event.target.value)}
                    placeholder="Nhập lý do để lưu audit"
                  />
                </label>
                <Button
                  variant="danger"
                  leftIcon={<FileX2 />}
                  loading={voidStatement.isPending}
                  disabled={voidReason.trim().length < 5}
                  onClick={() => voidStatement.mutate()}
                >
                  Hủy bảng kê
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Thông tin kỳ và người thuê</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <Info label="Mã bảng kê" value={bill.bill_code} />
              <Info label="Phòng" value={bill.room_name} />
              <Info label="Khu trọ" value={bill.property_name} />
              <Info label="Người thuê" value={bill.resident_name} />
              <Info label="Ngày tạo" value={formatDate(bill.created_at)} />
              <Info
                label="Đã xác nhận giao dịch"
                value={`${bill.payments.filter((payment) => payment.status === "CONFIRMED").length}`}
              />
              <Info label="Giao dịch cần xử lý" value={`${pendingPayments.length}`} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function formatBillingPeriodSafe(period: string): string {
  const [year, month] = period.split("-");
  return `Tháng ${Number(month)}/${year}`;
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
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const reject = useMutation({
    mutationFn: () => rejectBillingPayment(paymentId, reason.trim()),
    onSuccess: async () => {
      toast.success("Đã từ chối báo thanh toán và lưu lý do.");
      setReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.bill(billId) }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.bills }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.payments }),
      ]);
    },
    onError: (error) => toast.apiError(error, "Không thể từ chối báo thanh toán"),
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        aria-label="Lý do từ chối báo thanh toán"
        className="h-9 min-w-48 rounded-md border px-2 text-sm"
        minLength={5}
        maxLength={1000}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Lý do từ chối (ít nhất 5 ký tự)"
      />
      <Button
        size="sm"
        variant="danger"
        loading={reject.isPending}
        disabled={reason.trim().length < 5}
        onClick={() => reject.mutate()}
      >
        Từ chối
      </Button>
    </div>
  );
}
