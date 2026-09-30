"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardOverview from "../DashboardOverview";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types/user";
import { workspaceFallbackPath } from "@/lib/auth/workspace-routes";

export function RoleDashboardGate({ role }: { role: UserRole }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const capabilities = user?.dashboardCapabilities ?? [];
  const allowed = capabilities.includes(role);
  const fallbackPath = workspaceFallbackPath(capabilities);

  useEffect(() => {
    if (user && !allowed) router.replace(fallbackPath);
  }, [allowed, fallbackPath, router, user]);

  if (!user || !allowed) return null;
  return <DashboardOverview />;
}
