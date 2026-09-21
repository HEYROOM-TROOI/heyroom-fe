"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle, Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BillDetailMain } from "./_components/BillDetailMain";
import { BillDetailSidebar } from "./_components/BillDetailSidebar";
import { statusConfig } from "./_mockup";
import { useGetBillById, useUpdateBill, useDeleteBill } from "@/api/endpoints/bills";
import type { BillDetail as ApiBillDetail } from "@/api/models";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import type { BillDetail } from "./_types";

function formatPeriod(period: string): string {
  const [year, month] = period.split("-");
  return `Tháng ${parseInt(month, 10)}/${year}`;
}

function mapApiBillToDetail(apiBill: NonNullable<ApiBillDetail>): BillDetail {
  return {
    id: apiBill.id,
    invoiceNumber: apiBill.code,
    period: formatPeriod(apiBill.billing_period),
    status: apiBill.status as BillDetail["status"],
    dueDate: apiBill.due_date,
    createdAt: apiBill.created_at,
    tenant: {
      id: apiBill.resident_id,
      name: apiBill.resident_full_name || "",
      phone: apiBill.resident_phone || "",
      email: apiBill.resident_email || "",
    },
    room: apiBill.room_name || "",
    building: apiBill.building_name || "",
    items:
      apiBill.bill_items?.map((item) => ({
        id: item.id,
        name: item.fee_name,
        quantity: item.quantity ?? 1,
        unitPrice: item.unit_price,
        total: (item.quantity ?? 1) * item.unit_price,
      })) || [],
    subtotal: apiBill.total_amount ?? 0,
    discount: 0,
    total: apiBill.total_amount ?? 0,
    note: apiBill.notes || "",
    paymentHistory: [],
  };
}

export default function BillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const invalidate = useInvalidate();

  const { data, isLoading } = useGetBillById(id);

  const updateBillMutation = useUpdateBill({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật hóa đơn thành công");
        await invalidate.resource("bills", id);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật hóa đơn");
      },
    },
  });

  const deleteBillMutation = useDeleteBill({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa hóa đơn thành công");
        invalidate.removeDetail("bills", vars.id);
        await invalidate.resource("bills");
        router.push("/bills");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa hóa đơn");
      },
    },
  });

  const apiBill = data?.data;
  const bill = apiBill ? mapApiBillToDetail(apiBill) : null;

  const handleMarkAsPaid = () => {
    updateBillMutation.mutate({ id, data: { status: "paid" } });
  };

  const handleDelete = () => {
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    deleteBillMutation.mutate({ id });
    setConfirmDeleteOpen(false);
  };

  if (isLoading || !bill) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-12 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <div className="h-96 animate-pulse rounded bg-gray-200" />
          </div>
          <div>
            <div className="h-64 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Hóa đơn ${bill.invoiceNumber}`}
        description={`${bill.period} · Phòng ${bill.room} · ${bill.building}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/bills">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Quay lại
              </Button>
            </Link>
            <Link href={`/bills/${id}/edit`}>
              <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />}>
                Chỉnh sửa
              </Button>
            </Link>
            {bill.status !== "paid" && (
              <>
                <Button
                  variant="danger"
                  leftIcon={<XCircle className="h-4 w-4" />}
                  onClick={handleDelete}
                >
                  Hủy HĐ
                </Button>
                <Button
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={handleMarkAsPaid}
                  loading={updateBillMutation.isPending}
                >
                  Ghi nhận thu tiền
                </Button>
              </>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <BillDetailMain bill={bill} statusConfig={statusConfig} />
        </div>
        <div>
          <BillDetailSidebar bill={bill} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        variant="delete"
        title="Xóa hóa đơn"
        description={`Bạn có chắc chắn muốn xóa hóa đơn "${bill.invoiceNumber}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteBillMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
