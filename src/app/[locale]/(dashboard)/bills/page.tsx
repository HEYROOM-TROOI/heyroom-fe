"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { BillsTable } from "./_components/BillsTable";
import type { Bill } from "./_types";
import type { BadgeVariant } from "@/components/ui/badge";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  billingNumber,
  billingQueryKeys,
  formatBillingPeriod,
  getBillingBills,
  getBillingProperties,
  type BillStatus,
} from "@/lib/api/billing";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PERIOD_RE = /^\d{4}-\d{2}$/;
const BILL_STATUSES = new Set(["DRAFT", "ISSUED", "OVERDUE", "PAID", "CANCELLED"]);

export default function BillsPage() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const propertyParam = searchParams.get("property_id");
  const periodParam = searchParams.get("period");
  const initial = {
    status: statusParam && BILL_STATUSES.has(statusParam) ? statusParam : "",
    propertyId: propertyParam && UUID_RE.test(propertyParam) ? propertyParam : "",
    period: periodParam && PERIOD_RE.test(periodParam) ? periodParam : "",
  };
  return <BillsPageInner key={searchParams.toString()} initial={initial} />;
}

function BillsPageInner({
  initial,
}: {
  initial: { status: string; propertyId: string; period: string };
}) {
  const t = useTranslations("billing");
  const fmt = useFormat();
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const isTenantWorkspace = pathname.startsWith("/tenant/");
  const user = useAuthStore((state) => state.user);
  const canManage = Boolean(
    user?.roles?.some((role) => ["admin", "owner", "staff"].includes(role)),
  );
  const canWrite = canManage && !user?.roles?.includes("admin");
  const [propertyId, setPropertyId] = useState(initial.propertyId);
  const [status, setStatus] = useState(initial.status);
  const [period, setPeriod] = useState(initial.period);
  const [page, setPage] = useState(1);
  // formatBillingPeriod takes the generic translate signature; next-intl's t
  // narrows interpolation values, so adapt narrowly here.
  const tForLib = (key: string, values?: Record<string, unknown>): string =>
    t(key, values as Record<string, string | number | Date>);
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
    period: formatBillingPeriod(item.period, tForLib),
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

  const STATUS_CONFIG: Record<BillStatus, { label: string; variant: BadgeVariant }> = {
    DRAFT: { label: t("status.DRAFT"), variant: "default" },
    ISSUED: { label: t("status.ISSUED"), variant: "warning" },
    OVERDUE: { label: t("status.OVERDUE"), variant: "danger" },
    PAID: { label: t("status.PAID"), variant: "success" },
    CANCELLED: { label: t("status.CANCELLED"), variant: "secondary" },
  };
  const STATUS_OPTIONS = [
    { value: "", label: t("common.allStatuses") },
    { value: "ISSUED", label: t("status.ISSUED") },
    { value: "OVERDUE", label: t("status.OVERDUE") },
    { value: "PAID", label: t("status.PAID") },
  ];
  const MANAGER_STATUS_OPTIONS = [
    { value: "", label: t("common.allStatuses") },
    { value: "DRAFT", label: t("status.DRAFT") },
    ...STATUS_OPTIONS.slice(1),
    { value: "CANCELLED", label: t("status.CANCELLED") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          isAdminWorkspace
            ? t("billsList.titleAdmin")
            : isTenantWorkspace
              ? t("billsList.titleTenant")
              : t("billsList.titleDefault")
        }
        description={
          isAdminWorkspace
            ? t("billsList.descAdmin")
            : isTenantWorkspace
              ? t("billsList.descTenant")
              : t("billsList.descDefault")
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {canWrite && (
              <>
                <Link href="/bills/settings">
                  <Button variant="outline" leftIcon={<Settings2 className="h-4 w-4" />}>
                    {t("billsList.settingsCta")}
                  </Button>
                </Link>
                <Link href="/bills/create">
                  <Button leftIcon={<Plus className="h-4 w-4" />}>
                    {t("billsList.createCta")}
                  </Button>
                </Link>
              </>
            )}
            <Link href={isTenantWorkspace ? "/tenant/payments" : "/payments"}>
              <Button variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {t("billsList.transactionsCta")}
              </Button>
            </Link>
          </div>
        }
      />

      {canManage && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">{t("billsList.cardInFilter")}</p>
            <p className="mt-1 text-xl font-semibold">{total}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">{t("billsList.cardOutstanding")}</p>
            <p className="mt-1 text-xl font-semibold">{fmt.vnd(totalOutstanding)}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">{t("billsList.cardCollected")}</p>
            <p className="mt-1 text-xl font-semibold">{fmt.vnd(totalCollected)}</p>
          </div>
        </div>
      )}

      <div data-filters="" className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        {canManage && (
          <Select
            options={[
              { value: "", label: t("common.allProperties") },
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
          options={canManage ? MANAGER_STATUS_OPTIONS : STATUS_OPTIONS}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="min-w-48"
        />
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span>{t("common.periodLabel")}</span>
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
          {t("billsList.loadError")}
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
