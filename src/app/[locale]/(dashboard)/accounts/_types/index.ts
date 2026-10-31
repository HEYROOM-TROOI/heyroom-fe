export type AccountRole = "super_admin" | "admin" | "staff" | "technical" | "finance";
export type AccountStatus = "active" | "inactive";

export interface Account {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  status: AccountStatus;
  lastLogin: string;
  createdAt: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role_id: string;
  userName: string;
  userEmail: string;
  roleName: string;
  status: string;
  assigned_at: string | null;
  created_at: string | null;
}

export interface SelectOption {
  value: string;
  label: string;
}
