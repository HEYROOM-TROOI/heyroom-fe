"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpRight,
  FileText,
  Lightbulb,
  Droplets,
  ReceiptText,
  Wrench,
} from "lucide-react";
import { getTenantDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DashboardEmpty,
  DashboardError,
  DashboardLoading,
  DashboardMetric,
  DashboardSectionTitle,
  NotAvailableNote,
  formatDate,
  formatDateTime,
  formatVnd,
} from "./DashboardUi";

const billStatus: Record<string, string> = {
  ISSUED: "Đã phát hành",
  OVERDUE: "Quá hạn",
  PAID: "Đã thanh toán",
};

export function TenantDashboardPanel() {
  const query = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
  });
  if (query.isLoading) return <DashboardLoading label="Đang tải thông tin thuê trọ" />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  const nextBill = data.next_due_bill;
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            Thông tin gắn với tài khoản của bạn
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Cập nhật {formatDateTime(data.generated_at)} · mốc {data.as_of} ({data.timezone})
          </p>
        </div>
        <Link
          href={workspaceHref("tenant", "/account")}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:self-auto"
        >
          Hồ sơ của tôi <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </section>

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Không thể làm mới; đang giữ số liệu đã tải trước đó.
        </p>
      ) : null}
      {data.contracts.length === 0 ? (
        <DashboardEmpty
          title="Tài khoản chưa có hợp đồng đang hiệu lực"
          detail="Khi chủ trọ liên kết hồ sơ cư dân và hợp đồng với tài khoản này, thông tin chỗ ở và các kỳ thanh toán sẽ xuất hiện tại đây."
        />
      ) : (
        <section aria-labelledby="tenant-home-title">
          <DashboardSectionTitle
            id="tenant-home-title"
            title="Chỗ ở của bạn"
            description="Chỉ hiển thị hợp đồng hiệu lực được liên kết với tài khoản hiện tại."
          />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardMetric
              label="Hợp đồng đang hiệu lực"
              value={data.contracts.length}
              detail="Theo thời hạn hợp đồng tại ngày hiện tại"
              icon={FileText}
            />
            <DashboardMetric
              label="Còn phải thanh toán"
              value={nextBill ? formatVnd(nextBill.remaining_amount) : "—"}
              detail={
                nextBill
                  ? `${nextBill.period} · hạn ${formatDate(nextBill.due_date)}`
                  : "Không có bill cần thanh toán"
              }
              icon={ReceiptText}
            />
            <DashboardMetric
              label="Tiền điện trên bill"
              value={nextBill ? formatVnd(nextBill.electricity_amount) : "—"}
              detail={
                nextBill
                  ? `Sản lượng ghi nhận ${nextBill.electricity_usage}`
                  : "Chưa có bill để đối chiếu"
              }
              icon={Lightbulb}
            />
            <DashboardMetric
              label="Tiền nước trên bill"
              value={nextBill ? formatVnd(nextBill.water_amount) : "—"}
              detail={
                nextBill
                  ? `Sản lượng ghi nhận ${nextBill.water_usage}`
                  : "Chưa có bill để đối chiếu"
              }
              icon={Droplets}
            />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {data.contracts.map((contract) => (
              <Card key={contract.id} className="border-slate-200 shadow-none">
                <CardHeader className="flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">{contract.property_name}</CardTitle>
                    <p className="mt-1 text-sm text-slate-600">Phòng {contract.room_name}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#edf3fb] px-2.5 py-1 text-xs font-medium text-[#123b70]">
                    {contract.status === "ENDING_SOON" ? "Sắp hết hạn" : "Đang hiệu lực"}
                  </span>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-3 text-sm">
                  <p className="text-slate-600">
                    {formatDate(contract.start_date)}
                    {contract.end_date
                      ? ` – ${formatDate(contract.end_date)}`
                      : " – Không thời hạn"}
                  </p>
                  <Link
                    href={workspaceHref("tenant", "/contracts")}
                    className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                  >
                    Xem hợp đồng
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="tenant-bills-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <DashboardSectionTitle
            id="tenant-bills-title"
            title="Hóa đơn gần đây"
            description="Điện và nước hiển thị theo snapshot trên bill, không phải số đo công tơ trực tiếp."
          />
          <Link
            href={workspaceHref("tenant", "/bills")}
            className="mb-4 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#123b70] hover:underline"
          >
            Mở hóa đơn <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {data.bills.length === 0 ? (
          <DashboardEmpty
            title="Chưa có hóa đơn được phát hành"
            detail="Bill sẽ hiện khi chủ trọ phát hành kỳ thanh toán cho hồ sơ thuê của bạn."
          />
        ) : (
          <Card className="border-slate-200 shadow-none">
            <CardContent className="overflow-x-auto pt-5">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="pr-4 pb-3 font-medium">Kỳ</th>
                    <th className="pr-4 pb-3 font-medium">Cơ sở / phòng</th>
                    <th className="pr-4 pb-3 font-medium">Tổng bill</th>
                    <th className="pr-4 pb-3 font-medium">Còn phải trả</th>
                    <th className="pr-4 pb-3 font-medium">Hạn thanh toán</th>
                    <th className="pb-3 font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.bills.map((bill) => (
                    <tr key={bill.id}>
                      <th scope="row" className="py-3 pr-4 font-medium text-slate-900">
                        {bill.period}
                      </th>
                      <td className="py-3 pr-4 text-slate-700">
                        {bill.property_name} · {bill.room_name}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {formatVnd(bill.total_amount)}
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {formatVnd(bill.remaining_amount)}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{formatDate(bill.due_date)}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {billStatus[bill.status] ?? bill.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </section>
      <section aria-labelledby="tenant-incidents-title">
        <DashboardSectionTitle
          id="tenant-incidents-title"
          title="Yêu cầu sửa chữa của bạn"
          description="Chỉ đếm sự cố do tài khoản này báo; phần cập nhật và trao đổi chi tiết sẽ nối khi workflow sự cố được triển khai."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <DashboardMetric
            label="Đang xử lý"
            value={data.incidents.open}
            detail={`${data.incidents.total} yêu cầu của bạn đã ghi nhận`}
            icon={Wrench}
          />
          <DashboardMetric
            label="Ưu tiên cao"
            value={data.incidents.urgent}
            detail="Mức HIGH hoặc URGENT, chưa đóng"
            icon={AlertTriangle}
          />
        </div>
      </section>
      <NotAvailableNote
        items={[
          "chi tiết và thao tác cập nhật yêu cầu sửa chữa",
          "số đo IoT trực tiếp",
          "trợ lý AI/RAG theo tài liệu được cấp quyền",
        ]}
      />
    </div>
  );
}
