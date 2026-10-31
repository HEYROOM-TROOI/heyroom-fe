import type { PostDetail } from "../_types";

export const mockPost: PostDetail = {
  id: "1",
  title: "Thông báo lịch vệ sinh tòa nhà tháng 5",
  content: `Kính gửi toàn thể cư dân,

Ban quản lý tòa nhà thông báo lịch vệ sinh định kỳ tháng 5/2025 như sau:

• Thứ 2, ngày 5/5: Vệ sinh khu vực hành lang tầng 1-5
• Thứ 4, ngày 7/5: Vệ sinh sân thượng và khu vực phơi đồ
• Thứ 6, ngày 9/5: Vệ sinh toàn bộ thang bộ và thang máy
• Thứ 2, ngày 12/5: Tổng vệ sinh tầng hầm và bãi xe

Đề nghị cư dân tạo điều kiện thuận lợi cho nhân viên vệ sinh thực hiện nhiệm vụ. Trân trọng cảm ơn.`,
  status: "published",
  author: "Admin Lan",
  scope: "Tất cả",
  publishedAt: "2025-04-20T09:00:00",
  tags: ["thông báo", "vệ sinh"],
};
