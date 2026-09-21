import type { Post } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockPosts: Post[] = [
  {
    id: "1",
    title: "Thông báo lịch vệ sinh tòa nhà tháng 5",
    status: "published",
    author: "Admin Lan",
    scope: "Tất cả",
    visibility: "public",
    isFeatured: true,
    buildingIds: ["toa-a", "toa-b"],
    roomIds: undefined,
    publishedAt: "2025-04-20T09:00:00",
  },
  {
    id: "2",
    title: "Hướng dẫn sử dụng máy giặt cộng đồng",
    status: "published",
    author: "Admin Lan",
    scope: "Tòa A, Tòa B",
    visibility: "public",
    isFeatured: true,
    buildingIds: ["toa-a", "toa-b"],
    roomIds: undefined,
    publishedAt: "2025-04-15T14:00:00",
  },
  {
    id: "3",
    title: "Thông báo mất điện ngoài kế hoạch",
    status: "draft",
    author: "Admin Minh",
    scope: "Tòa C",
    visibility: "private",
    isFeatured: false,
    buildingIds: ["toa-c"],
    roomIds: undefined,
    publishedAt: null,
  },
  {
    id: "4",
    title: "Chào mừng cư dân mới tháng 4",
    status: "archived",
    author: "Admin Lan",
    scope: "Tất cả",
    visibility: "public",
    isFeatured: false,
    buildingIds: undefined,
    roomIds: undefined,
    publishedAt: "2025-04-01T08:00:00",
  },
];

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Nháp", variant: "default" },
  published: { label: "Đã đăng", variant: "success" },
  archived: { label: "Đã ẩn", variant: "secondary" },
};

export const statusOptions = [
  { value: "", label: "Tất cả" },
  { value: "published", label: "Đã đăng" },
  { value: "draft", label: "Nháp" },
  { value: "archived", label: "Đã ẩn" },
];

export const buildingOptions = [
  { value: "", label: "Tất cả tòa nhà" },
  { value: "toa-a", label: "Tòa A" },
  { value: "toa-b", label: "Tòa B" },
  { value: "toa-c", label: "Tòa C" },
];

export const roomOptions: Record<string, Array<{ value: string; label: string }>> = {
  "toa-a": [
    { value: "a101-a120", label: "A101 - A120" },
    { value: "a201-a220", label: "A201 - A220" },
    { value: "a301-a320", label: "A301 - A320" },
  ],
  "toa-b": [
    { value: "b101-b120", label: "B101 - B120" },
    { value: "b201-b220", label: "B201 - B220" },
    { value: "b301-b320", label: "B301 - B320" },
  ],
  "toa-c": [
    { value: "c101-c120", label: "C101 - C120" },
    { value: "c201-c220", label: "C201 - C220" },
    { value: "c301-c320", label: "C301 - C320" },
  ],
};
