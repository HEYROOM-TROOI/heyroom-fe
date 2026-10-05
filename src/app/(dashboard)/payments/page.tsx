"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { PaymentsTable } from "./_components/PaymentsTable";
import {
  getBillingPayments,
  getBillingProperties,
  billingQueryKeys,
  type PaymentMethod,
  type PaymentStatus,
} from "@/lib/api/billing";
import { useAuthStore } from "@/lib/stores/auth.store";

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "PENDING", label: "Chờ xác nhận" },
  { value: "PARTIAL", label: "Một phần (dữ liệu cũ)" },
  { value: "CONFIRMED", label: "Đã xác nhận" },
  { value: "FAILED", label: "Thất bại" },
  { value: "REFUNDED", label: "Đã hoàn tiền" },
];
const METHOD_OPTIONS = [
  { value: "", label: "Tất cả phương thức" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản" },
  { value: "CASH", label: "Tiền mặt" },
  { value: "OTHER", label: "Khác" },
];

export default function PaymentsPage() {
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const user = useAuthStore((state) => state.user);
  const canManage = Boolean(
    user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)),
  );
  const [propertyId, setPropertyId] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
    enabled: canManage,
  });
  const query = useQuery({
    queryKey: [...billingQueryKeys.payments, { propertyId, status, method, page }],
    queryFn: ({ signal }) =>
      getBillingPayments(
        {
          ...(propertyId ? { property_id: propertyId } : {}),
          ...(status ? { status: status as PaymentStatus } : {}),
          ...(method ? { method: method as PaymentMethod } : {}),
          page,
          pageSize: 20,
        },
        signal,
      ),
  });
  const data = query.data?.data;
  const pageSize = data?.pageSize ?? 20;
  const total = data?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isAdminWorkspace ? "Lịch sử thanh toán tiền thuê" : "Giao dịch thanh toán"}
        description={
          isAdminWorkspace
            ? "Lịch sử Tenant thanh toán cho Owner để giám sát và hỗ trợ. Không gộp với phí gói dịch vụ Owner trả HeyRoom."
            : "Tenant báo chuyển khoản ở trạng thái chờ; chủ trọ xác nhận sau khi đối chiếu tiền đã nhận."
        }
      />
      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        {canManage && (
          <Select
            options={[
              { value: "", label: "Tất cả khu trọ" },
              ...(properties.data?.data?.rows ?? []).map((property) => ({
                value: property.id,
                label: property.name,
              })),
            ]}
            value={propertyId}
            onValueChange={(value) => {
              setPropertyId(value);
              setPage(1);
            }}
            className="min-w-52"
          />
        )}
        <Select
          options={STATUS_OPTIONS}
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          className="min-w-44"
        />
        <Select
          options={METHOD_OPTIONS}
          value={method}
          onValueChange={(value) => {
            setMethod(value);
            setPage(1);
          }}
          className="min-w-48"
        />
      </div>
      {query.isError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Không tải được giao dịch. Vui lòng thử tải lại.
        </p>
      )}
      <div className="overflow-hidden rounded-xl border bg-white">
        <PaymentsTable
          payments={data?.rows ?? []}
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
