import Link from "next/link";
import { Send, History, FileText } from "lucide-react";

const quickLinks = [
  {
    href: "/notifications/create",
    icon: Send,
    title: "Gửi thông báo mới",
    description: "Gửi push, email hoặc SMS theo tài khoản, căn hộ, tòa nhà",
    color: "bg-blue-50 text-blue-600",
  },
  {
    href: "/notifications/history",
    icon: History,
    title: "Lịch sử gửi",
    description: "Xem lại tất cả thông báo đã gửi, tỉ lệ đọc và lỗi gửi",
    color: "bg-green-50 text-green-600",
  },
  {
    href: "/notifications/templates",
    icon: FileText,
    title: "Mẫu thông báo",
    description: "Quản lý các mẫu nội dung dùng lại nhanh",
    color: "bg-purple-50 text-purple-600",
  },
];

export function NotificationsQuickLinks() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {quickLinks.map(({ href, icon: Icon, title, description, color }) => (
        <Link
          key={href}
          href={href}
          className="flex gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{title}</p>
            <p className="mt-0.5 text-sm text-gray-500">{description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
