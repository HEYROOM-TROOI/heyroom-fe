"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Search,
  ClipboardCheck,
  Users,
  Clock,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  CalendarClock,
  X,
} from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  useGetResidenceRecordDashboard,
  useGetResidenceExpirationAlerts,
} from "@/api/endpoints/residence-records";
import { useGetResidents } from "@/api/endpoints/residents";
import { ResidenceRecordPanel } from "./_components/ResidenceRecordDialog";

const STATUS_LABELS: Record<string, string> = {
  not_registered: "Chưa đăng ký",
  in_progress: "Đang xử lý",
  returned: "Bị trả về",
  registered: "Đã có tạm trú",
  expiring_soon: "Sắp hết hạn",
  expired: "Hết hạn",
  pending_deletion: "Cần xóa tạm trú",
  deleted: "Đã xóa tạm trú",
};

const STATUS_VARIANT: Record<
  string,
  "default" | "warning" | "success" | "danger" | "secondary"
> = {
  not_registered: "secondary",
  in_progress: "warning",
  returned: "danger",
  registered: "success",
  expiring_soon: "warning",
  expired: "danger",
  pending_deletion: "warning",
  deleted: "secondary",
};

const STATUS_DOT: Record<string, string> = {
  not_registered: "bg-gray-400",
  in_progress: "bg-amber-500",
  returned: "bg-red-500",
  registered: "bg-emerald-500",
  expiring_soon: "bg-orange-500",
  expired: "bg-red-600",
  pending_deletion: "bg-orange-400",
  deleted: "bg-gray-500",
};

const CHART_COLORS = [
  "#94a3b8",
  "#f59e0b",
  "#ef4444",
  "#22c55e",
  "#f97316",
  "#dc2626",
  "#fb923c",
  "#6b7280",
];

const statusOptions = [
  { label: "Tất cả trạng thái", value: "" },
  { label: "Chưa đăng ký", value: "not_registered" },
  { label: "Đang xử lý", value: "in_progress" },
  { label: "Bị trả về", value: "returned" },
  { label: "Đã có tạm trú", value: "registered" },
  { label: "Sắp hết hạn", value: "expiring_soon" },
  { label: "Hết hạn", value: "expired" },
  { label: "Cần xóa tạm trú", value: "pending_deletion" },
  { label: "Đã xóa tạm trú", value: "deleted" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getDaysRemaining(expDate: string): number | null {
  if (!expDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expDate);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function ResidenceRecordsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 500);

  const { data: dashboardData } = useGetResidenceRecordDashboard({ query: {} });
  const { data: alertsData } = useGetResidenceExpirationAlerts(undefined, { query: {} });

  const filters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];
    if (debouncedSearch) parts.push(`full_name|phone|id_card@=${debouncedSearch}`);
    if (statusFilter) parts.push(`residence_record.status==${statusFilter}`);
    return parts.join(",");
  }, [debouncedSearch, statusFilter]);

  const { data: residentsData, isLoading } = useGetResidents({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const dashboard = dashboardData?.data;
  const chartData = (dashboard?.items || []).map((item) => ({
    name: item.label,
    value: item.count,
    percentage: item.percentage,
    status: item.status,
  }));

  const residents = residentsData?.data?.rows || [];
  const totalCount = residentsData?.data?.count || 0;
  const pageSize = residentsData?.data?.pageSize || 20;
  const totalPages = Math.ceil(totalCount / pageSize);

  const handleOpenDialog = (residentId: string) => {
    setSelectedResidentId(residentId);
  };

  const counts = {
    not_registered: dashboard?.items?.find((i) => i.status === "not_registered")?.count || 0,
    in_progress: dashboard?.items?.find((i) => i.status === "in_progress")?.count || 0,
    registered: dashboard?.items?.find((i) => i.status === "registered")?.count || 0,
  };

  const summaryCards = [
    {
      label: "Tổng cư dân",
      value: dashboard?.total || 0,
      icon: <Users className="h-5 w-5" />,
      accent: "primary" as const,
    },
    {
      label: "Chưa đăng ký",
      value: counts.not_registered,
      icon: <ClipboardCheck className="h-5 w-5" />,
      accent: "neutral" as const,
    },
    {
      label: "Đang xử lý",
      value: counts.in_progress,
      icon: <Clock className="h-5 w-5" />,
      accent: "warning" as const,
    },
    {
      label: "Đã có tạm trú",
      value: counts.registered,
      icon: <CheckCircle2 className="h-5 w-5" />,
      accent: "success" as const,
    },
  ];

  return (
    <>
      <DataTablePage
        title="Hồ sơ cư trú"
        description="Quản lý hồ sơ cư trú và minh chứng của cư dân"
        icon={<ClipboardCheck className="h-4 w-4" />}
        summaryCards={summaryCards}
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="Tìm theo tên, CCCD, SĐT..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              leftElement={<Search className="h-4 w-4" />}
              className="w-72"
            />
            <Select
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && residents.length === 0}
        emptyTitle="Không tìm thấy cư dân"
        emptyDescription="Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
        pagination={
          totalPages > 1
            ? { page, pageSize, total: totalCount, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <div className="flex flex-col gap-6 p-5">
          {/* Chart section */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50/80 to-white p-5 sm:flex-row sm:items-center"
          >
            <div className="relative h-[180px] w-[180px] shrink-0">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={82}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={
                        ((
                          value: unknown,
                          _name: unknown,
                          props: { payload?: { percentage?: number } },
                        ) => [`${value} (${props?.payload?.percentage ?? 0}%)`]) as never
                      }
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid #e5e7eb",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="skeleton h-[180px] w-[180px] rounded-full" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-800 tabular-nums">
                  {dashboard?.total || 0}
                </span>
                <span className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                  Tổng
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2.5">
              <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                Phân bố trạng thái
              </p>
              {chartData.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.08 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                  />
                  <span className="flex-1 text-sm text-gray-600">{item.name}</span>
                  <span className="text-sm font-bold text-gray-800 tabular-nums">
                    {item.value}
                  </span>
                  <span className="text-xs text-gray-400 tabular-nums">
                    {item.percentage}%
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Expiration alerts section */}
          {alertsData?.data && alertsData.data.total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-orange-50/40 p-5"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <p className="text-sm font-semibold text-orange-800">
                  Cảnh báo hết hạn tạm trú
                </p>
                <Badge variant="warning" className="ml-auto">
                  {alertsData.data.total} cư dân
                </Badge>
              </div>

              <div className="flex flex-col gap-3">
                {alertsData.data.groups.map((group, gIdx) =>
                  group.count > 0 ? (
                    <div key={gIdx} className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="h-3.5 w-3.5 text-orange-500" />
                        <span className="text-xs font-semibold tracking-wider text-orange-700 uppercase">
                          {group.label}
                        </span>
                        <span className="text-xs text-orange-500">({group.count})</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        {group.items.map((item) => (
                          <div
                            key={item.residence_record_id}
                            className="flex items-center gap-3 rounded-lg border border-orange-100 bg-white/80 px-3 py-2 transition-colors hover:bg-white"
                          >
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-[10px] font-bold text-orange-600">
                              {item.days_remaining}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-gray-800">
                                {item.resident_name}
                              </p>
                              <p className="truncate text-xs text-gray-400">
                                {item.phone || "Chưa có SĐT"}
                                {item.record_code ? ` · ${item.record_code}` : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-500">Hết hạn</p>
                              <p className="text-sm font-semibold text-orange-600">
                                {item.expiration_date}
                              </p>
                            </div>
                            <ChevronRight
                              className="h-4 w-4 cursor-pointer text-gray-300 transition-colors hover:text-orange-500"
                              onClick={() => handleOpenDialog(item.resident_id)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null,
                )}
              </div>
            </motion.div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-2 py-3 text-left text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Cư dân
                  </th>
                  <th className="px-2 py-3 text-left text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Liên hệ
                  </th>
                  <th className="px-2 py-3 text-left text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Vị trí
                  </th>
                  <th className="px-2 py-3 text-left text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Ngày hết hạn
                  </th>
                  <th className="px-2 py-3 text-left text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Trạng thái
                  </th>
                  <th className="px-2 py-3 text-right text-xs font-semibold tracking-wider text-gray-400 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {residents.map((resident, idx) => {
                  const record = (
                    resident as unknown as {
                      residence_record?: {
                        status?: string;
                        expiration_date?: string | null;
                      } | null;
                    }
                  ).residence_record;
                  const recordStatus = record?.status || "not_registered";
                  const expDate = record?.expiration_date || null;
                  const daysLeft = expDate ? getDaysRemaining(expDate) : null;
                  const residence = (
                    resident as unknown as {
                      residence?: {
                        building_name?: string;
                        apartment_name?: string;
                        room_name?: string;
                      } | null;
                    }
                  ).residence;
                  const locationText = residence
                    ? [residence.building_name, residence.apartment_name, residence.room_name]
                        .filter(Boolean)
                        .join(" · ")
                    : null;
                  return (
                    <motion.tr
                      key={resident.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.03, duration: 0.2 }}
                      className="group cursor-pointer transition-colors hover:bg-gray-50/80"
                      onClick={() => handleOpenDialog(resident.id)}
                    >
                      <td className="px-2 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-500">
                            {getInitials(resident.full_name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-800">
                              {resident.full_name}
                            </p>
                            <p className="truncate text-xs text-gray-400">
                              {resident.id_card || "Chưa có CCCD"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3.5">
                        <span className="text-gray-600">{resident.phone || "-"}</span>
                      </td>
                      <td className="px-2 py-3.5">
                        <span className={locationText ? "text-gray-600" : "text-gray-300"}>
                          {locationText || "Chưa xếp chỗ"}
                        </span>
                      </td>
                      <td className="px-2 py-3.5">
                        {expDate ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm text-gray-600">{expDate}</span>
                            {daysLeft !== null && daysLeft >= 0 && daysLeft <= 30 && (
                              <span
                                className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                                  daysLeft <= 7
                                    ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                                    : daysLeft <= 15
                                      ? "bg-orange-50 text-orange-700 ring-1 ring-orange-200"
                                      : "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200"
                                }`}
                              >
                                Còn {daysLeft} ngày
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-2 py-3.5">
                        <div className="inline-flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[recordStatus] || "bg-gray-400"}`}
                          />
                          <Badge variant={STATUS_VARIANT[recordStatus] || "default"}>
                            {STATUS_LABELS[recordStatus] || recordStatus}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-2 py-3.5 text-right">
                        <ChevronRight className="ml-auto h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-500" />
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </DataTablePage>

      {/* Inline residence record panel */}
      {selectedResidentId && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">Hồ sơ cư trú</h2>
            <button
              onClick={() => setSelectedResidentId(null)}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <ResidenceRecordPanel
              residentId={selectedResidentId}
              onClose={() => setSelectedResidentId(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
