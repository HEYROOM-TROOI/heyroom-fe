export type UserRole = "admin" | "owner" | "staff" | "tenant";

export const USER_ROLES = [
  "admin",
  "owner",
  "staff",
  "tenant",
] as const satisfies readonly UserRole[];
export const ROLE_SCOPE_TYPES = ["PROPERTY", "BUILDING"] as const;

export type RoleScopeType = (typeof ROLE_SCOPE_TYPES)[number];
export interface UserRoleScope {
  roleId: string;
  scopeType: RoleScopeType;
  propertyId?: string;
  buildingId?: string;
}

/** Stable role entry points used by the dashboard shell. */
export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  owner: "/dashboard/owner",
  staff: "/dashboard/staff",
  tenant: "/dashboard/tenant",
};

export type UserStatus = "active" | "inactive" | "suspended";

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  /** Backend returns all assignments; role remains the primary display role for compatibility. */
  roles?: UserRole[];
  /** Stable dashboard role selected by the backend user_roles.is_primary contract. */
  primaryRole?: UserRole | null;
  scopes?: UserRoleScope[];
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}
