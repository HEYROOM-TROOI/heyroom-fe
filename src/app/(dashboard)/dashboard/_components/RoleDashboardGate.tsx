"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardOverview from "../DashboardOverview";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";

export function RoleDashboardGate({ role }: { role: UserRole }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const roles = user?.roles?.length ? user.roles : user ? [user.role] : [];
  const allowed = roles.includes(role);

  useEffect(() => {
    if (user && !allowed) router.replace(ROLE_DASHBOARD_ROUTES[user.role]);
  }, [allowed, router, user]);

  if (!user || !allowed) return null;
  return <DashboardOverview />;
}
