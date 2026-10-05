"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, ClipboardCheck, Users } from "lucide-react";
import { getAdminDashboard } from "@/lib/api/dashboard";
import {
  DashboardMetric,
  DashboardError,
  DashboardLoading,
  formatDateTime,
} from "./DashboardUi";
import { PortfolioMetrics } from "./PortfolioMetrics";

function currentPeriod(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}`;
}

export function AdminDashboardPanel() {
  const [period, setPeriod] = useState(currentPeriod);
  const query = useQuery({
    queryKey: ["dashboard", "admin", period],
    queryFn: () => getAdminDashboard({ period }),
    staleTime: 30_000,
  });

  if (query.isLoading) return <DashboardLoading label="Đang tải dashboard quản trị" />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            Toàn nền tảng
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Cập nhật {formatDateTime(data.generated_at)} · mốc {data.as_of} ({data.timezone})
          </p>
        </div>
        <div>
          <label
            htmlFor="admin-period-filter"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Kỳ thanh toán
          </label>
          <input
            id="admin-period-filter"
            type="month"
            value={period}
            max={currentPeriod()}
            onChange={(event) => setPeriod(event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none sm:w-48"
          />
        </div>
      </section>

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Không thể làm mới; đang giữ số liệu đã tải trước đó.
        </p>
      ) : null}
      <section aria-labelledby="admin-platform-title">
        <h2 id="admin-platform-title" className="sr-only">
          Tổng quan nền tảng
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label="Tài khoản"
            value={data.platform.users}
            detail="Tài khoản chưa xóa mềm"
            icon={Users}
          />
          <DashboardMetric
            label="Chủ trọ"
            value={data.platform.owners}
            detail="Tài khoản có role owner"
            icon={Building2}
          />
          <DashboardMetric
            label="Hồ sơ cư dân hoạt động"
            value={data.platform.residents}
            detail="Resident đang hoạt động"
            icon={Users}
          />
          <DashboardMetric
            label="Hồ sơ chủ trọ chờ duyệt"
            value={data.platform.pending_owner_applications}
            detail="Owner application trạng thái PENDING"
            icon={ClipboardCheck}
          />
        </div>
      </section>
      <PortfolioMetrics
        role="admin"
        occupancy={data.occupancy}
        currentResidents={data.current_residents}
        finance={data.finance}
        operations={data.operations}
        properties={data.properties}
        propertyOccupancy={data.property_occupancy}
      />
      <p className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-950">
        Dữ liệu thanh toán ở phần này là tiền thuê tenant trả cho chủ trọ. Đây không phải doanh
        thu dịch vụ của HeyRoom.
      </p>
    </div>
  );
}
