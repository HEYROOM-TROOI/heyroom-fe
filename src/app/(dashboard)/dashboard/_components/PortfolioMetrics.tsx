import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  CircleDollarSign,
  DoorOpen,
  Radio,
  Wrench,
  Users,
} from "lucide-react";
import type {
  DashboardFinance,
  DashboardOccupancy,
  DashboardOperations,
  DashboardPropertyOccupancy,
} from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DashboardMetric,
  DashboardSectionTitle,
  NotAvailableNote,
  formatPercent,
  formatVnd,
} from "./DashboardUi";

export function PortfolioMetrics({
  role,
  occupancy,
  currentResidents,
  finance,
  operations,
  properties,
  propertyOccupancy,
}: {
  role: "owner" | "admin";
  occupancy: DashboardOccupancy;
  currentResidents: { people_present: number; guests_present: number };
  finance: DashboardFinance;
  operations: DashboardOperations;
  properties: Array<{ id: string; name: string; status: string }>;
  propertyOccupancy: DashboardPropertyOccupancy[];
}) {
  const highestAmount = finance.trend.reduce((max, row) => {
    const issued = BigInt(row.issued.split(".")[0] || "0");
    const collected = BigInt(row.collected.split(".")[0] || "0");
    return issued > max
      ? issued > collected
        ? issued
        : collected
      : collected > max
        ? collected
        : max;
  }, BigInt(0));
  const chartWidth = (value: string) => {
    const amount = BigInt(value.split(".")[0] || "0");
    if (highestAmount === BigInt(0)) return 0;
    return Number((amount * BigInt(100)) / highestAmount);
  };

  return (
    <div className="space-y-8">
      <section aria-labelledby="portfolio-occupancy">
        <DashboardSectionTitle
          id="portfolio-occupancy"
          title="Tình trạng phòng thuê"
          description={`Mỗi phòng được tính là một đơn vị cho thuê, kể cả khi có nhiều cư dân. Hợp đồng hiệu lực tại ${occupancy.definition === "active_room_contract_as_of_date" ? "ngày hiện tại" : "thời điểm chốt"}. Tỷ lệ: ${formatPercent(occupancy.rate_percent)}.`}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label="Phòng đang thuê"
            value={`${occupancy.occupied_rooms}/${occupancy.rentable_rooms}`}
            detail={`${formatPercent(occupancy.rate_percent)} trên số phòng khai thác`}
            icon={DoorOpen}
          />
          <DashboardMetric
            label="Phòng còn trống"
            value={occupancy.vacant_rooms}
            detail="Chưa có hợp đồng đang thuê hoặc giữ chỗ"
            icon={Building2}
          />
          <DashboardMetric
            label="Phòng bảo trì"
            value={occupancy.maintenance_rooms}
            detail="Được tách khỏi mẫu số tỷ lệ lấp đầy"
            icon={Wrench}
          />
          <DashboardMetric
            label="Người đang cư trú"
            value={currentResidents.people_present}
            detail={`${currentResidents.guests_present} khách đang lưu trú · theo ResidentStay`}
            icon={Users}
          />
        </div>
        {occupancy.reserved_rooms > 0 || occupancy.status_conflicts > 0 ? (
          <div
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            role="status"
          >
            <p className="font-semibold">Phòng cần theo dõi</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              {occupancy.reserved_rooms > 0 ? (
                <li>{occupancy.reserved_rooms} phòng đã giữ chỗ</li>
              ) : null}
              {occupancy.status_conflicts > 0 ? (
                <li>{occupancy.status_conflicts} phòng có trạng thái lệch với hợp đồng</li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="portfolio-finance">
        <DashboardSectionTitle
          id="portfolio-finance"
          title="Thu và công nợ tiền thuê"
          description={`Kỳ ${finance.trend.at(-1)?.period ?? "hiện tại"} · tính từ bill đã phát hành và thanh toán đã xác nhận.`}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label="Đã thu trong kỳ"
            value={formatVnd(finance.collected_period)}
            detail="Payment đã xác nhận"
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label="Bill đã phát hành"
            value={formatVnd(finance.issued_period)}
            detail={`${finance.unpaid_bills} bill còn dư nợ`}
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label="Còn phải thu"
            value={formatVnd(finance.outstanding_total)}
            detail={`${formatVnd(finance.overdue_total)} đã quá hạn`}
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label="Chờ xác nhận thanh toán"
            value={finance.pending_payment_reports}
            detail="Báo cáo thanh toán đang chờ đối soát"
            icon={CircleDollarSign}
          />
        </div>
        <Card className="mt-4 border-slate-200 shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Sáu kỳ gần nhất</CardTitle>
            <p className="text-sm text-slate-500">
              Đối chiếu bill đã phát hành với tiền đã xác nhận.
            </p>
          </CardHeader>
          <CardContent>
            {finance.trend.some(
              (row) =>
                BigInt(row.issued.split(".")[0] || "0") > BigInt(0) ||
                BigInt(row.collected.split(".")[0] || "0") > BigInt(0),
            ) ? (
              <ul className="space-y-4" aria-label="Xu hướng phát hành và thu tiền theo kỳ">
                {finance.trend.map((row) => (
                  <li
                    key={row.period}
                    className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-4"
                  >
                    <span className="text-sm font-medium text-slate-700">{row.period}</span>
                    <div className="space-y-1.5" aria-hidden="true">
                      <div className="h-2 overflow-hidden rounded bg-slate-100">
                        <span
                          className="block h-full rounded bg-[#123b70]"
                          style={{ width: `${chartWidth(row.issued)}%` }}
                        />
                      </div>
                      <div className="h-2 overflow-hidden rounded bg-slate-100">
                        <span
                          className="block h-full rounded bg-[#b85e15]"
                          style={{ width: `${chartWidth(row.collected)}%` }}
                        />
                      </div>
                    </div>
                    <div className="col-span-2 flex justify-between gap-2 text-xs text-slate-600 sm:col-span-1 sm:block sm:text-right">
                      <span>Phát hành {formatVnd(row.issued)}</span>
                      <span className="sm:ml-3">Đã thu {formatVnd(row.collected)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                Chưa có bill được phát hành trong sáu kỳ này.
              </p>
            )}
            <div
              className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600"
              aria-label="Chú giải biểu đồ"
            >
              <span className="inline-flex items-center gap-2">
                <i aria-hidden="true" className="size-2 rounded-full bg-[#123b70]" />
                Bill phát hành
              </span>
              <span className="inline-flex items-center gap-2">
                <i aria-hidden="true" className="size-2 rounded-full bg-[#b85e15]" />
                Payment đã xác nhận
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {propertyOccupancy.length > 0 ? (
        <section aria-labelledby="portfolio-properties">
          <DashboardSectionTitle
            id="portfolio-properties"
            title="Cơ sở trong phạm vi"
            description="Mỗi dòng dùng cùng công thức, được tính riêng theo property."
          />
          <Card className="border-slate-200 shadow-none">
            <CardContent className="overflow-x-auto pt-5">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="pr-4 pb-3 font-medium">Cơ sở</th>
                    <th className="pr-4 pb-3 font-medium">Đã thuê</th>
                    <th className="pr-4 pb-3 font-medium">Tỷ lệ</th>
                    <th className="pr-4 pb-3 font-medium">Cư trú</th>
                    <th className="pb-3 font-medium">Truy cập</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {propertyOccupancy.map((property) => (
                    <tr key={property.property_id}>
                      <th scope="row" className="py-3 pr-4 font-medium text-slate-900">
                        {property.property_name}
                      </th>
                      <td className="py-3 pr-4 text-slate-700">
                        {property.occupied_rooms}/{property.rentable_rooms}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {formatPercent(property.rate_percent)}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {property.people_present} người
                      </td>
                      <td className="py-3">
                        <Link
                          className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                          href={workspaceHref(role, `/properties/${property.property_id}`)}
                        >
                          Chi tiết
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {properties.length > propertyOccupancy.length ? (
                <p className="mt-3 text-xs text-slate-500">
                  Một số cơ sở không hoạt động hoặc chưa có chỗ khai thác nên không xuất hiện
                  trong thống kê occupancy.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </section>
      ) : (
        <Card className="border-slate-200 shadow-none">
          <CardContent className="flex items-start gap-3 pt-5">
            <Building2 aria-hidden="true" className="mt-0.5 size-5 text-slate-500" />
            <p className="text-sm leading-6 text-slate-600">
              Chưa có phòng thuộc cơ sở đang khai thác. Tạo cấu trúc phòng để theo dõi tỷ lệ
              lấp đầy.
            </p>
          </CardContent>
        </Card>
      )}

      <section aria-labelledby="portfolio-operations">
        <DashboardSectionTitle
          id="portfolio-operations"
          title="Sự cố và thiết bị"
          description="Số đếm theo property scope từ dữ liệu HeyRoom; trạng thái thiết bị là trạng thái lưu gần nhất, không phải kết nối realtime."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label="Sự cố đang mở"
            value={operations.incidents.open}
            detail="Đã báo, đã giao việc hoặc đang xử lý"
            icon={Wrench}
          />
          <DashboardMetric
            label="Sự cố ưu tiên cao"
            value={operations.incidents.urgent}
            detail="Mức HIGH hoặc URGENT, chưa đóng"
            icon={AlertTriangle}
          />
          <DashboardMetric
            label="Thiết bị online"
            value={`${operations.devices.online}/${operations.devices.total}`}
            detail={`${operations.devices.unclaimed} thiết bị chưa ghép nối`}
            icon={Radio}
          />
          <DashboardMetric
            label="Offline hoặc lỗi"
            value={operations.devices.offline + operations.devices.faulty}
            detail={`${operations.devices.offline} offline · ${operations.devices.faulty} cần kiểm tra`}
            icon={AlertTriangle}
          />
        </div>
      </section>
      {role === "admin" ? (
        <p className="text-xs leading-5 text-slate-500">
          Các khoản bill và tiền đã thu ở đây là tiền thuê giữa tenant và chủ trọ, không phải
          doanh thu của HeyRoom.
        </p>
      ) : null}
      <NotAvailableNote
        items={[
          "giao việc và cập nhật vòng đời sự cố",
          "số đo công tơ IoT trực tiếp",
          "trợ lý AI",
        ]}
      />
    </div>
  );
}
