"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { TenantBottomNav } from "@/components/layout/tenant-bottom-nav";
import { getProfile } from "@/api/endpoints/authentication";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import type { UserRole } from "@/lib/types/user";
import { workspaceFallbackPath, workspaceFromPath } from "@/lib/auth/workspace-routes";
import { unavailableFeatureFor } from "@/lib/navigation/unavailable-features";
import { UnavailableFeaturePage } from "@/components/layout/unavailable-feature-page";
import { DashboardFooter } from "@/components/layout/dashboard-footer";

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
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();
  const [sessionState, setSessionState] = useState<
    "checking" | "authenticated" | "unauthenticated"
  >("checking");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [verifiedCapabilities, setVerifiedCapabilities] = useState<UserRole[]>([]);
  const [verifiedRoles, setVerifiedRoles] = useState<UserRole[]>([]);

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
        setVerifiedRoles(profileUser.roles ?? []);
        setSessionState("authenticated");
      })
      .catch(() => {
        if (!active) return;
        // Session expired/revoked: cached private queries must not survive.
        queryClient.clear();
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
  }, [clearAuth, isHydrated, queryClient, router, setAuth]);

  // A tenant role may enter tenant-scoped pages to complete onboarding even
  // before a current rental grants dashboard capability. The APIs still scope
  // every record to the authenticated tenant.
  const canUseTenantOnboarding =
    requestedWorkspace === "tenant" && verifiedRoles.includes("tenant");
  const workspaceForbidden =
    sessionState === "authenticated" &&
    ((verifiedCapabilities.length === 0 && !canUseTenantOnboarding) ||
      (requestedWorkspace !== null &&
        !verifiedCapabilities.includes(requestedWorkspace) &&
        !canUseTenantOnboarding));
  const fallbackPath = workspaceFallbackPath(verifiedCapabilities);

  useEffect(() => {
    if (!workspaceForbidden) return;
    router.replace(fallbackPath);
  }, [fallbackPath, router, workspaceForbidden]);

  if (!isHydrated || sessionState === "checking") return null;
  if (sessionState === "unauthenticated" || workspaceForbidden || !isAuthenticated)
    return null;

  const unavailableFeature = unavailableFeatureFor(pathname);
  // Many links inside a workspace leave its name out of the address, as the sidebar allows for.
  const assistantWorkspace = requestedWorkspace ?? user?.primaryRole ?? user?.role;

  return (
    <div className="fixed inset-0 flex overflow-hidden">
      <Sidebar mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onMenuClick={() => setMobileMenuOpen(true)} />
        <main
          className={`min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-4 md:p-6 lg:p-8 ${
            requestedWorkspace === "tenant"
              ? "pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-8"
              : ""
          }`}
          style={{ background: "var(--canvas)" }}
        >
          <div className="mx-auto max-w-[1440px]">
            {unavailableFeature ? (
              <UnavailableFeaturePage feature={unavailableFeature.key} />
            ) : (
              children
            )}
            <DashboardFooter />
          </div>
        </main>
      </div>
      {requestedWorkspace === "tenant" ? <TenantBottomNav /> : null}
      {assistantWorkspace === "tenant" || assistantWorkspace === "owner" ? (
        <FloatingAssistant workspace={assistantWorkspace} />
      ) : null}
    </div>
  );
}
