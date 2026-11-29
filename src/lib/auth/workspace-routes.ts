import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";
import { isAppLocale } from "@/i18n/routing";

export const WORKSPACE_ROLES = [
  "admin",
  "owner",
  "staff",
  "tenant",
] as const satisfies readonly UserRole[];

export function workspaceFromPath(pathname: string): UserRole | null {
  const segments = pathname.split("/").filter(Boolean);
  // Skip the locale prefix when callers pass a raw window.location path.
  if (isAppLocale(segments[0])) segments.shift();
  const segment = segments[0] === "dashboard" ? segments[1] : segments[0];
  return WORKSPACE_ROLES.includes(segment as UserRole) ? (segment as UserRole) : null;
}

export function workspaceHref(role: UserRole, href: string): string {
  if (href === "/dashboard" || href === `/dashboard/${role}`) {
    return `/${role}/dashboard`;
  }
  if (href.startsWith("/dashboard/")) {
    const dashboardRole = href.split("/")[2] as UserRole | undefined;
    if (dashboardRole && WORKSPACE_ROLES.includes(dashboardRole)) {
      return `/${dashboardRole}/dashboard`;
    }
  }
  return href === "/" ? `/${role}` : `/${role}${href}`;
}

export function workspaceFallbackPath(capabilities: readonly UserRole[]): string {
  const role = capabilities[0];
  return role ? ROLE_DASHBOARD_ROUTES[role] : "/";
}
