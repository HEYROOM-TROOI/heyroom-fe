import type { UserPublic } from "@/api/models/userPublic";
import type { User, UserRole, UserStatus } from "@/lib/types/user";

const USER_ROLES = [
  "admin",
  "owner",
  "staff",
  "tenant",
] as const satisfies readonly UserRole[];
const USER_STATUSES = [
  "active",
  "inactive",
  "suspended",
] as const satisfies readonly UserStatus[];

function rolesOf(value: string[] | undefined): UserRole[] {
  return Array.from(
    new Set(
      (value ?? []).filter((role): role is UserRole => USER_ROLES.includes(role as UserRole)),
    ),
  );
}

const ROLE_PRIORITY: readonly UserRole[] = ["admin", "owner", "staff", "tenant"];

export function primaryRoleOf(
  roles: readonly UserRole[],
  requested?: string | null,
): UserRole {
  if (
    requested &&
    USER_ROLES.includes(requested as UserRole) &&
    roles.includes(requested as UserRole)
  ) {
    return requested as UserRole;
  }
  return ROLE_PRIORITY.find((candidate) => roles.includes(candidate)) ?? "tenant";
}

function statusOf(value: string | undefined): UserStatus {
  return USER_STATUSES.includes(value as UserStatus) ? (value as UserStatus) : "active";
}

/** Convert the canonical auth/profile payload into the small client session model. */
export function mapPublicUser(source: UserPublic): User {
  const roles = rolesOf(source.roles);
  const role = primaryRoleOf(roles, source.primary_role);
  return {
    id: source.id,
    email: source.email,
    phone: source.phone?.trim() || undefined,
    fullName:
      [source.first_name, source.last_name].filter(Boolean).join(" ") ||
      source.username ||
      source.email,
    avatar: source.avatar_url ?? source.avatar_id ?? undefined,
    role,
    roles,
    primaryRole: role,
    status: statusOf(source.status),
    permissions: source.permissions ?? [],
    dashboardCapabilities:
      (
        source as UserPublic & { dashboard_capabilities?: string[] }
      ).dashboard_capabilities?.filter((candidate): candidate is UserRole =>
        USER_ROLES.includes(candidate as UserRole),
      ) ?? [],
    createdAt: "",
    updatedAt: "",
  };
}
