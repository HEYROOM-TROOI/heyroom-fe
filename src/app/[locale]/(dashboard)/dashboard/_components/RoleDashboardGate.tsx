"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import DashboardOverview from "../DashboardOverview";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types/user";
import { workspaceFallbackPath } from "@/lib/auth/workspace-routes";

export function RoleDashboardGate({ role }: { role: UserRole }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const capabilities = user?.dashboardCapabilities ?? [];
  // B-07: a tenant-role account without current eligibility (no linked
  // resident, pending invite, contract awaiting signature/activation, ended
  // rental) still gets its dashboard so the onboarding state renders with the
  // correct next step instead of silently redirecting away.
  const allowed =
    capabilities.includes(role) ||
    (role === "tenant" && (user?.roles ?? []).includes("tenant"));
  const fallbackPath = workspaceFallbackPath(capabilities);

  useEffect(() => {
    if (user && !allowed) router.replace(fallbackPath);
  }, [allowed, fallbackPath, router, user]);

  if (!user || !allowed) return null;
  return <DashboardOverview />;
}
