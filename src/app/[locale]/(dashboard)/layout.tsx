import { headers } from "next/headers";
import type { UserRole } from "@/lib/types/user";
import DashboardLayoutClient from "./DashboardLayoutClient";

const WORKSPACE_ROLES = new Set<UserRole>(["admin", "owner", "staff", "tenant"]);

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  const headerWorkspace = requestHeaders.get("x-heyroom-workspace");
  const requestedWorkspace =
    headerWorkspace && WORKSPACE_ROLES.has(headerWorkspace as UserRole)
      ? (headerWorkspace as UserRole)
      : null;

  return (
    <DashboardLayoutClient requestedWorkspace={requestedWorkspace}>
      {children}
    </DashboardLayoutClient>
  );
}
