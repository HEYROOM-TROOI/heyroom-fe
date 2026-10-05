"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { BillsTable } from "./_components/BillsTable";
import type { Bill } from "./_types";
import type { BadgeVariant } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  BILL_STATUS_LABELS,
  billingNumber,
  billingQueryKeys,
  formatBillingPeriod,
  getBillingBills,
  getBillingProperties,
  type BillStatus,
} from "@/lib/api/billing";

const STATUS_CONFIG: Record<BillStatus, { label: string; variant: BadgeVariant }> = {
  DRAFT: { label: BILL_STATUS_LABELS.DRAFT, variant: "default" },
  ISSUED: { label: BILL_STATUS_LABELS.ISSUED, variant: "warning" },
  OVERDUE: { label: BILL_STATUS_LABELS.OVERDUE, variant: "danger" },
  PAID: { label: BILL_STATUS_LABELS.PAID, variant: "success" },
  CANCELLED: { label: BILL_STATUS_LABELS.CANCELLED, variant: "secondary" },
};

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "DRAFT", label: "Nháp" },
  { value: "ISSUED", label: "Chờ thanh toán" },
  { value: "OVERDUE", label: "Quá hạn" },
  { value: "PAID", label: "Đã thanh toán đủ" },
  { value: "CANCELLED", label: "Đã hủy" },
];

export default function BillsPage() {
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const user = useAuthStore((state) => state.user);
  const canManage = Boolean(
    user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)),
  );
  const [propertyId, setPropertyId] = useState("");
  const [status, setStatus] = useState("");
  const [period, setPeriod] = useState("");
  const [page, setPage] = useState(1);
  const propertiesQuery = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
    enabled: canManage,
  });
  const query = useQuery({
    queryKey: [...billingQueryKeys.bills, { propertyId, status, period, page }],
    queryFn: ({ signal }) =>
      getBillingBills(
        {
          ...(propertyId ? { property_id: propertyId } : {}),
          ...(status ? { status: status as BillStatus } : {}),
          ...(period ? { period } : {}),
          page,
          pageSize: 20,
        },
        signal,
      ),
  });

  const data = query.data?.data;
  const bills: Bill[] = (data?.rows ?? []).map((item) => ({
    id: item.id,
    invoiceNumber: item.bill_code,
    tenant: item.resident_name,
    room: item.room_name,
    building: item.property_name,
    total: billingNumber(item.total_amount),
    status: item.status,
    dueDate: item.due_date,
    period: formatBillingPeriod(item.period),
  }));
  const totalOutstanding = (data?.rows ?? []).reduce(
    (sum, bill) => sum + billingNumber(bill.remaining_amount),
    0,
  );
  const totalCollected = (data?.rows ?? []).reduce(
    (sum, bill) => sum + billingNumber(bill.paid_amount),
    0,
  );
  const pageSize = data?.pageSize ?? 20;
  const total = data?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isAdminWorkspace ? "Bảng kê tiền thuê toàn nền tảng" : "Bảng kê tiền thuê"}
        description={
          isAdminWorkspace
            ? "Lịch sử nghĩa vụ tiền thuê Tenant → Owner để hỗ trợ kiểm tra. Đây không phải doanh thu HeyRoom hay hóa đơn điện tử thuế."
            : "Theo dõi khoản phải thu của từng kỳ thuê trong phạm vi được cấp quyền. Đây là bảng kê nội bộ, không thay thế hóa đơn điện tử thuế."
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {canManage && (
              <>
                <Link href="/bills/settings">
                  <Button variant="outline" leftIcon={<Settings2 className="h-4 w-4" />}>
                    Thiết lập thu phí
                  </Button>
                </Link>
                <Link href="/bills/create">
                  <Button leftIcon={<Plus className="h-4 w-4" />}>Tạo bảng kê kỳ</Button>
                </Link>
              </>
            )}
            <Link href="/payments">
              <Button variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Giao dịch
              </Button>
            </Link>
          </div>
        }
      />

      {canManage && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Bảng kê trong bộ lọc</p>
            <p className="mt-1 text-xl font-semibold">{total}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Còn phải thu trên trang này</p>
            <p className="mt-1 text-xl font-semibold">
              {totalOutstanding.toLocaleString("vi-VN")} ₫
            </p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Đã xác nhận thu trên trang này</p>
            <p className="mt-1 text-xl font-semibold">
              {totalCollected.toLocaleString("vi-VN")} ₫
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        {canManage && (
          <Select
            options={[
              { value: "", label: "Tất cả khu trọ" },
              ...(propertiesQuery.data?.data?.rows ?? []).map((property) => ({
                value: property.id,
                label: property.name,
              })),
            ]}
            value={propertyId}
            onChange={(event) => {
              setPropertyId(event.target.value);
              setPage(1);
            }}
            className="min-w-52"
          />
        )}
        <Select
          options={STATUS_OPTIONS}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="min-w-48"
        />
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span>Kỳ</span>
          <input
            type="month"
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value);
              setPage(1);
            }}
            className="rounded-md border px-3 py-2 text-gray-900"
          />
        </label>
      </div>

      {query.isError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Không tải được bảng kê. Vui lòng thử tải lại.
        </p>
      )}
      <div className="rounded-xl border border-gray-200 bg-white">
        <BillsTable
          bills={bills}
          statusConfig={STATUS_CONFIG}
          page={page}
          onPageChange={setPage}
          isLoading={query.isLoading}
          meta={{
            page,
            pageSize,
            total,
            totalPages: Math.max(1, Math.ceil(total / pageSize)),
          }}
        />
      </div>
    </div>
  );
}
