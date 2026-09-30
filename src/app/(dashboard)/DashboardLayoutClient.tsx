"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { getProfile } from "@/api/endpoints/authentication";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import type { UserRole } from "@/lib/types/user";
import { workspaceFallbackPath, workspaceFromPath } from "@/lib/auth/workspace-routes";

export default function DashboardLayoutClient({
  children,
  requestedWorkspace: requestedWorkspaceFromServer,
}: {
  children: React.ReactNode;
  requestedWorkspace: UserRole | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const requestedWorkspace = workspaceFromPath(pathname) ?? requestedWorkspaceFromServer;
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [sessionState, setSessionState] = useState<
    "checking" | "authenticated" | "unauthenticated"
  >("checking");
  const [verifiedCapabilities, setVerifiedCapabilities] = useState<UserRole[]>([]);

  useEffect(() => {
    if (!isHydrated) return;
    let active = true;
    void getProfile()
      .then((response) => {
        if (!response.data) throw new Error("Profile response is empty");
        const profileUser = mapPublicUser(response.data);
        if (!active) return;
        setAuth(profileUser);
        setVerifiedCapabilities(profileUser.dashboardCapabilities ?? []);
        setSessionState("authenticated");
      })
      .catch(() => {
        if (!active) return;
        clearAuth();
        setSessionState("unauthenticated");
        const returnTo =
          typeof window === "undefined"
            ? "/dashboard"
            : `${window.location.pathname}${window.location.search}`;
        router.replace(`/login?returnTo=${encodeURIComponent(returnTo)}`);
      });
    return () => {
      active = false;
    };
  }, [clearAuth, isHydrated, router, setAuth]);

  const workspaceForbidden =
    sessionState === "authenticated" &&
    (verifiedCapabilities.length === 0 ||
      (requestedWorkspace !== null && !verifiedCapabilities.includes(requestedWorkspace)));
  const fallbackPath = workspaceFallbackPath(verifiedCapabilities);

  useEffect(() => {
    if (!workspaceForbidden) return;
    router.replace(fallbackPath);
  }, [fallbackPath, router, workspaceForbidden]);

  if (!isHydrated || sessionState === "checking") return null;
  if (sessionState === "unauthenticated" || workspaceForbidden || !isAuthenticated)
    return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />
      <div className="flex h-full w-full flex-col overflow-hidden">
        <Header />
        <main
          className="h-full flex-1 overflow-y-auto p-4 md:p-6"
          style={{ background: "var(--canvas)" }}
        >
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
