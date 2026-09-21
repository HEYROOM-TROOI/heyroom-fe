"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks";
import type { BadgeVariant } from "@/components/ui/badge";
import { BillsSummaryBadges } from "./_components/BillsSummaryBadges";
import { BillsTable } from "./_components/BillsTable";
import { statusConfig, statusOptions, monthOptions } from "./_mockup";
import { useGetBills } from "@/api/endpoints/bills";
import type { BillListItem } from "@/api/models";
import type { Bill } from "./_types";

function formatPeriod(period: string): string {
  const [year, month] = period.split("-");
  return `Tháng ${parseInt(month, 10)}/${year}`;
}

function mapApiBillToUi(apiBill: BillListItem): Bill {
  return {
    id: apiBill.id,
    invoiceNumber: apiBill.code,
    tenant: apiBill.resident_full_name || "",
    room: apiBill.room_name || "",
    building: apiBill.building_name || "",
    total: apiBill.total_amount ?? 0,
    status: apiBill.status as Bill["status"],
    dueDate: apiBill.due_date,
    period: formatPeriod(apiBill.billing_period),
  };
}

export default function BillsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const filters = useMemo(() => {
    const conditions: string[] = [];
    if (debouncedSearch) {
      conditions.push(`(code|resident_full_name|room_name)@=${debouncedSearch}`);
    }
    if (statusFilter) {
      conditions.push(`status==${statusFilter}`);
    }
    return conditions.length > 0 ? conditions.join("&&") : undefined;
  }, [debouncedSearch, statusFilter]);

  const { data, isLoading } = useGetBills({
    page,
    pageSize: 20,
    sortField: "created_at",
    sortOrder: "desc",
    filters,
  });

  const apiRows = data?.data?.rows || [];
  const bills = apiRows.map(mapApiBillToUi);

  const summary = {
    total: data?.data?.count || 0,
    pending: apiRows.filter((b) => b.status === "pending").length,
    overdue: apiRows.filter((b) => b.status === "overdue").length,
    paid: apiRows.filter((b) => b.status === "paid").length,
  };

  const summaryItems = [
    { label: "Tổng", value: summary.total, variant: "default" as BadgeVariant },
    { label: "Chờ thu", value: summary.pending, variant: "warning" as BadgeVariant },
    { label: "Quá hạn", value: summary.overdue, variant: "danger" as BadgeVariant },
    { label: "Đã thu", value: summary.paid, variant: "success" as BadgeVariant },
  ];

  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  const paginationMeta = { page, pageSize, total, totalPages };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Hóa đơn"
        description={`${summary.pending} chờ thu · ${summary.overdue} quá hạn · ${summary.paid} đã thu`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
              Xuất Excel
            </Button>
            <Link href="/bills/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Tạo hóa đơn</Button>
            </Link>
          </div>
        }
      />

      <BillsSummaryBadges items={summaryItems} />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Tìm theo tên, số HĐ, phòng..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftElement={<Search className="h-4 w-4" />}
          className="w-72"
        />
        <Select
          options={statusOptions}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        />
        <Select options={monthOptions} className="w-40" />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <BillsTable
          bills={bills}
          statusConfig={statusConfig}
          page={page}
          onPageChange={setPage}
          isLoading={isLoading}
          meta={paginationMeta}
        />
      </div>
    </div>
  );
}
