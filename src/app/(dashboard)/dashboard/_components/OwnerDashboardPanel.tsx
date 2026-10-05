"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarClock, MessageSquareText } from "lucide-react";
import { getOwnerDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { Card, CardContent } from "@/components/ui/card";
import {
  DashboardEmpty,
  DashboardError,
  DashboardLoading,
  DashboardSectionTitle,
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

export function OwnerDashboardPanel() {
  const [period, setPeriod] = useState(currentPeriod);
  const [propertyId, setPropertyId] = useState("");
  const query = useQuery({
    queryKey: ["dashboard", "owner", propertyId || null, period],
    queryFn: () =>
      getOwnerDashboard({ ...(propertyId ? { property_id: propertyId } : {}), period }),
    staleTime: 30_000,
  });

  if (query.isLoading) return <DashboardLoading label="Đang tải dashboard chủ trọ" />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            Phạm vi dữ liệu của bạn
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Cập nhật {formatDateTime(data.generated_at)} · mốc {data.as_of} ({data.timezone})
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="owner-property-filter"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Cơ sở
            </label>
            <select
              id="owner-property-filter"
              value={propertyId}
              onChange={(event) => setPropertyId(event.target.value)}
              className="h-10 w-full min-w-52 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none"
            >
              <option value="">Tất cả cơ sở của tôi</option>
              {data.properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="owner-period-filter"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Kỳ thanh toán
            </label>
            <input
              id="owner-period-filter"
              type="month"
              value={period}
              max={currentPeriod()}
              onChange={(event) => setPeriod(event.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none"
            />
          </div>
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
      {data.properties.length === 0 ? (
        <DashboardEmpty
          title="Bạn chưa có cơ sở HeyRoom"
          detail="Tạo cơ sở và khai báo các phòng cho thuê để bắt đầu theo dõi hoạt động."
        />
      ) : (
        <PortfolioMetrics
          role="owner"
          occupancy={data.occupancy}
          currentResidents={data.current_residents}
          finance={data.finance}
          operations={data.operations}
          properties={data.properties}
          propertyOccupancy={data.property_occupancy}
        />
      )}

      <section aria-labelledby="owner-action-title">
        <DashboardSectionTitle
          id="owner-action-title"
          title="Việc cần xử lý"
          description="Các số đếm lấy trực tiếp từ hàng đợi của property bạn được quản lý."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href={workspaceHref("owner", "/property-inquiries")}
            className="group flex min-h-24 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            <span className="flex items-center gap-3">
              <MessageSquareText aria-hidden="true" className="size-5 text-[#123b70]" />
              <span>
                <span className="block font-semibold text-slate-900">Yêu cầu xem / thuê</span>
                <span className="mt-1 block text-sm text-slate-600">
                  {data.actions.pending_inquiries} yêu cầu đang chờ xử lý
                </span>
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-slate-400 group-hover:text-[#123b70]"
            />
          </Link>
          <Link
            href={workspaceHref("owner", "/contracts")}
            className="group flex min-h-24 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            <span className="flex items-center gap-3">
              <CalendarClock aria-hidden="true" className="size-5 text-[#123b70]" />
              <span>
                <span className="block font-semibold text-slate-900">
                  Hợp đồng sắp hiệu lực
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  {data.actions.signed_future_contracts} hợp đồng đã ký, chờ ngày bắt đầu
                </span>
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-slate-400 group-hover:text-[#123b70]"
            />
          </Link>
        </div>
      </section>
      <Card className="border-slate-200 shadow-none">
        <CardContent className="pt-4 text-sm leading-6 text-slate-600">
          Các chỉ số thu tiền dựa trên hóa đơn đã phát hành và payment đã xác nhận. Số điện,
          nước là snapshot trên bill; dashboard không giả định dữ liệu công tơ IoT trực tiếp.
        </CardContent>
      </Card>
    </div>
  );
}
