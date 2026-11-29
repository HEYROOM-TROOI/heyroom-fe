"use client";

import { usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAYMENT_STATUSES = new Set(["PENDING", "PARTIAL", "CONFIRMED", "FAILED", "REFUNDED"]);

export default function PaymentsPage() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const propertyParam = searchParams.get("property_id");
  const initial = {
    status: statusParam && PAYMENT_STATUSES.has(statusParam) ? statusParam : "",
    propertyId: propertyParam && UUID_RE.test(propertyParam) ? propertyParam : "",
  };
  return <PaymentsPageInner key={searchParams.toString()} initial={initial} />;
}

function PaymentsPageInner({ initial }: { initial: { status: string; propertyId: string } }) {
  const t = useTranslations("billing");
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const user = useAuthStore((state) => state.user);
  const canManage = Boolean(
    user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)),
  );
  const [propertyId, setPropertyId] = useState(initial.propertyId);
  const [status, setStatus] = useState(initial.status);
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

  const STATUS_OPTIONS = [
    { value: "", label: t("common.allStatuses") },
    { value: "PENDING", label: t("paymentStatus.PENDING") },
    { value: "PARTIAL", label: t("paymentStatus.PARTIAL") },
    { value: "CONFIRMED", label: t("paymentStatus.CONFIRMED") },
    { value: "FAILED", label: t("paymentStatus.FAILED") },
    { value: "REFUNDED", label: t("paymentStatus.REFUNDED") },
  ];
  const METHOD_OPTIONS = [
    { value: "", label: t("payments.allMethods") },
    { value: "BANK_TRANSFER", label: t("paymentMethod.BANK_TRANSFER") },
    { value: "CASH", label: t("paymentMethod.CASH") },
    { value: "OTHER", label: t("paymentMethod.OTHER") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isAdminWorkspace ? t("payments.titleAdmin") : t("payments.titleDefault")}
        description={isAdminWorkspace ? t("payments.descAdmin") : t("payments.descDefault")}
      />
      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        {canManage && (
          <Select
            options={[
              { value: "", label: t("common.allProperties") },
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
          {t("payments.loadError")}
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
