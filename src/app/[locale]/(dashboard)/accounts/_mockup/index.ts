import type { Account } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockAccounts: Account[] = [
  {
    id: "1",
    fullName: "Nguyễn Thị Lan",
    email: "lan@heyroom.vn",
    role: "admin",
    status: "active",
    lastLogin: "2025-04-22 09:30",
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    fullName: "Trần Văn Minh",
    email: "minh.tech@heyroom.vn",
    role: "technical",
    status: "active",
    lastLogin: "2025-04-22 08:00",
    createdAt: "2024-02-15",
  },
  {
    id: "3",
    fullName: "Phạm Thị Hương",
    email: "huong@heyroom.vn",
    role: "staff",
    status: "inactive",
    lastLogin: "2025-03-10 14:00",
    createdAt: "2024-03-01",
  },
  {
    id: "4",
    fullName: "Lê Văn Hùng",
    email: "hung.tech@heyroom.vn",
    role: "technical",
    status: "active",
    lastLogin: "2025-04-21 17:00",
    createdAt: "2024-04-10",
  },
];

export const roleConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  super_admin: { label: "Super Admin", variant: "danger" },
  admin: { label: "Admin", variant: "info" },
  staff: { label: "Nhân viên", variant: "secondary" },
  technical: { label: "Kỹ thuật", variant: "warning" },
  finance: { label: "Tài chính", variant: "success" },
};

export const roleOptions = [
  { value: "", label: "Tất cả role" },
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Nhân viên" },
  { value: "technical", label: "Kỹ thuật" },
];
