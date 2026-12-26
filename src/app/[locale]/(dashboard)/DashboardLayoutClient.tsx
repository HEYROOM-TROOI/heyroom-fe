"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { TenantBottomNav } from "@/components/layout/tenant-bottom-nav";
import { getProfile } from "@/api/endpoints/authentication";
import { isSignedOutError } from "@/api/mutator/custom-instance";
import { ConnectionLost } from "@/components/pwa/ConnectionLost";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import type { UserRole } from "@/lib/types/user";
import { workspaceFallbackPath, workspaceFromPath } from "@/lib/auth/workspace-routes";
import { unavailableFeatureFor } from "@/lib/navigation/unavailable-features";
import { UnavailableFeaturePage } from "@/components/layout/unavailable-feature-page";
import { DashboardFooter } from "@/components/layout/dashboard-footer";

const SIDEBAR_COLLAPSED_KEY = "heyroom:sidebar-collapsed";

// Storage can be blocked by the browser: the sidebar then simply starts open.
function readSidebarCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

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
    "checking" | "authenticated" | "unauthenticated" | "unreachable"
  >("checking");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setSessionState("checking");
    setAttempt((count) => count + 1);
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Safe to read here: nothing renders until the session check has run in the browser.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readSidebarCollapsed);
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
      .catch((error: unknown) => {
        if (!active) return;
        // On a phone the connection often drops: keep the session and offer to try again.
        if (!(error instanceof Error) && !isSignedOutError(error)) {
          setSessionState("unreachable");
          return;
        }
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
  }, [attempt, clearAuth, isHydrated, queryClient, router, setAuth]);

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

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      // Not remembered for next time, still folds now.
    }
  };

  if (!isHydrated || sessionState === "checking") return null;
  if (sessionState === "unreachable") return <ConnectionLost onRetry={retry} />;
  if (sessionState === "unauthenticated" || workspaceForbidden || !isAuthenticated)
    return null;

  const unavailableFeature = unavailableFeatureFor(pathname);
  // Many links inside a workspace leave its name out of the address, as the sidebar allows for.
  const assistantWorkspace = requestedWorkspace ?? user?.primaryRole ?? user?.role;

  return (
    <div className="fixed inset-0 flex overflow-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          onMenuClick={() => setMobileMenuOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
        />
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
