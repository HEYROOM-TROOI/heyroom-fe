"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES } from "@/lib/types/user";

export default function DashboardIndexPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (user) router.replace(ROLE_DASHBOARD_ROUTES[user.role]);
  }, [router, user]);

  return null;
}
