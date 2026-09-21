import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Bell } from "lucide-react";

const overdueSchedule = [
  { day: 1, label: "Ngay ngày quá hạn" },
  { day: 3, label: "Sau 3 ngày" },
  { day: 7, label: "Sau 7 ngày" },
  { day: 14, label: "Sau 14 ngày" },
];

const channelOptions = [
  { value: "push", label: "Push notification" },
  { value: "email", label: "Email" },
  { value: "both", label: "Cả hai" },
];

const channelShortOptions = [
  { value: "push", label: "Push" },
  { value: "email", label: "Email" },
  { value: "both", label: "Cả hai" },
];

export function PaymentRemindersSettings() {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-blue-500" />
            <CardTitle>Nhắc trước hạn</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <label className="w-40 shrink-0 text-sm text-gray-700">Nhắc trước hạn</label>
              <Input type="number" defaultValue="7" className="w-20" />
              <span className="text-sm text-gray-500">ngày</span>
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 shrink-0 text-sm text-gray-700">Kênh gửi</label>
              <Select options={channelOptions} defaultValue="both" className="w-44" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Nội dung nhắc</label>
              <textarea
                rows={3}
                defaultValue="Hóa đơn tháng {month} của bạn sắp đến hạn vào {due_date}. Vui lòng thanh toán đúng hạn."
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-gray-400">
                Biến dùng được: {"{month}"}, {"{due_date}"}, {"{amount}"}, {"{tenant_name}"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-red-500" />
            <CardTitle>Nhắc sau khi quá hạn</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="mb-3 text-sm font-medium text-gray-700">
                Lịch nhắc định kỳ sau quá hạn
              </p>
              {overdueSchedule.map((r) => (
                <div
                  key={r.day}
                  className="flex items-center gap-3 border-b border-gray-200 py-2 last:border-0"
                >
                  <input type="checkbox" defaultChecked className="h-4 w-4 rounded" />
                  <span className="flex-1 text-sm text-gray-700">{r.label}</span>
                  <Select options={channelShortOptions} defaultValue="both" className="w-32" />
                </div>
              ))}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Nội dung nhắc quá hạn
              </label>
              <textarea
                rows={3}
                defaultValue="Hóa đơn tháng {month} của bạn đã quá hạn {days_overdue} ngày. Số tiền cần thanh toán: {amount}."
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Cài đặt chung</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <label className="shrink-0 text-sm text-gray-700">Giờ gửi hằng ngày</label>
              <Input type="time" defaultValue="08:00" className="w-32" />
            </div>
            <div className="flex items-center gap-3">
              <label className="shrink-0 text-sm text-gray-700">Dừng nhắc sau</label>
              <Input type="number" defaultValue="30" className="w-20" />
              <span className="text-sm text-gray-500">ngày</span>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" defaultChecked className="h-4 w-4 rounded" />
              <label className="text-sm text-gray-700">Gửi báo cáo tuần cho admin</label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
