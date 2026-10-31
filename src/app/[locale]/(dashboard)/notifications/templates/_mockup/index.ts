import type { NotificationTemplate } from "../_types";

export const mockTemplates: NotificationTemplate[] = [
  {
    id: "1",
    name: "Nhắc hóa đơn hằng tháng",
    title: "Hóa đơn tháng {month} đã sẵn sàng",
    body: "Hóa đơn tháng {month} của bạn là {amount}. Vui lòng thanh toán trước ngày {due_date}.",
    category: "billing",
    usedCount: 24,
  },
  {
    id: "2",
    name: "Nhắc quá hạn",
    title: "Hóa đơn tháng {month} đã quá hạn",
    body: "Hóa đơn tháng {month} của bạn đã quá hạn {days_overdue} ngày. Số tiền: {amount}.",
    category: "billing",
    usedCount: 7,
  },
  {
    id: "3",
    name: "Chào mừng cư dân mới",
    title: "Chào mừng {tenant_name} đến với {building}!",
    body: "Chúng tôi rất vui được chào đón bạn. Nếu cần hỗ trợ, vui lòng liên hệ ban quản lý.",
    category: "general",
    usedCount: 18,
  },
  {
    id: "4",
    name: "Sự cố đã xử lý",
    title: "Sự cố của bạn đã được xử lý",
    body: "Sự cố '{issue_title}' bạn báo cáo đã được xử lý xong. Vui lòng đánh giá dịch vụ.",
    category: "incident",
    usedCount: 31,
  },
];

export const categoryLabel: Record<string, { label: string; color: string }> = {
  billing: { label: "Hóa đơn", color: "bg-blue-50 text-blue-700" },
  incident: { label: "Sự cố", color: "bg-orange-50 text-orange-700" },
  general: { label: "Chung", color: "bg-gray-100 text-gray-700" },
};
