"use client";

import {
  Building2,
  CalendarDays,
  ChevronDown,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { NotificationBell } from "@/components/layout/notification-bell";
import { SupportButton } from "@/components/messaging/SupportButton";
import { MessagesHeaderLink } from "@/components/messaging/MessagesHeaderLink";
import { LegalProfileReminder } from "@/components/account/LegalProfileReminder";
import { useInstallSheet, useInstallWay } from "@/lib/pwa/install";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useInvalidate } from "@/lib/query/invalidate";
import { useLogout } from "@api/endpoints/authentication";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useRouter, usePathname } from "@/i18n/navigation";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { getTenantDashboard } from "@/lib/api/dashboard";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";

export function Header({
  onMenuClick,
  sidebarCollapsed,
}: {
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("navigation.header");
  const tNavigation = useTranslations("navigation");
  const tPwa = useTranslations("pwa.install");
  const installWay = useInstallWay();
  const openInstall = useInstallSheet((state) => state.setOpen);
  const { user, clearAuth } = useAuthStore();
  const locale = useLocale();
  const workspace = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const todayText = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const initials = (user?.fullName || user?.email || "?")
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .slice(-2)
    .join("")
    .toUpperCase();
  const workspaces = (user?.dashboardCapabilities ?? []) as UserRole[];
  const logoutMutation = useLogout();
  const invalidate = useInvalidate();
  const inputRef = useRef<HTMLInputElement>(null);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const assistantQuery = useAiCapabilities(isHydrated && !!user);
  const assistantAvailable =
    !!assistantQuery.data?.data?.enabled && (assistantQuery.data.data.tools?.length ?? 0) > 0;
  const isTenant = workspace === "tenant";
  // Same key/fn as TenantDashboardPanel so the mobile header reuses the cache.
  const tenantQuery = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
    enabled: isTenant,
  });
  const tenantContracts = tenantQuery.data?.contracts ?? [];
  const tenantContract = tenantContracts[0];
  const tenantHomeTitle = tenantContract?.property_name ?? "HeyRoom";
  const tenantHomeSub = tenantContract
    ? tenantContracts.length > 1
      ? t("tenantRooms", { count: tenantContracts.length })
      : [tenantContract.building_name, tenantContract.room_name].filter(Boolean).join(" · ")
    : t("workspaceRoles.tenant");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // ignore
    } finally {
      // Drop cached tenant data so an account switch cannot reuse it.
      invalidate.clearAll();
      clearAuth();
      router.push("/login");
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-[calc(4rem+env(safe-area-inset-top))] items-center justify-between border-b px-3 pt-[env(safe-area-inset-top)] transition-[padding] duration-300 motion-reduce:transition-none sm:px-6",
        // Room for the tab that sticks out of the folded sidebar.
        sidebarCollapsed && "lg:pl-[52px]",
      )}
      style={{
        borderColor: "var(--border)",
        background: "var(--surface)",
      }}
    >
      {/* Left: Toggle + Date (tenant mobile: home chip instead) */}
      <div className="flex items-center gap-4">
        {isTenant && (
          <div className="flex items-center gap-2.5 lg:hidden">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#0f1b2e]"
            >
              <Building2 className="size-4 text-white" />
            </span>
            <div className="min-w-0 leading-tight">
              <p
                className="max-w-44 truncate text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                {tenantHomeTitle}
              </p>
              <p className="max-w-44 truncate text-xs" style={{ color: "var(--text-muted)" }}>
                {tenantHomeSub}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onMenuClick}
          className={`size-9 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] ${isTenant ? "hidden" : "flex lg:hidden"}`}
          aria-label={tNavigation("sidebar.expand")}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <p
          className={`hidden items-center gap-2 text-sm text-[var(--text-muted)] ${isTenant ? "lg:flex" : "sm:flex"}`}
        >
          <CalendarDays className="size-4" aria-hidden="true" />
          {todayText}
        </p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <div className={isTenant ? "hidden lg:block" : undefined}>
          <LanguageSwitcher variant="light" />
        </div>

        {/* Notification (Task 43): unread badge + inbox + web-push opt-in */}
        {workspace !== "admin" ? <SupportButton /> : null}
        {workspace !== "admin" ? <MessagesHeaderLink /> : null}
        <NotificationBell />
        <LegalProfileReminder />

        {/* User Dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex items-center gap-2.5 rounded-full transition-opacity outline-none hover:opacity-80">
              {user?.avatar ? (
                <Avatar src={user.avatar} name={user?.fullName} size="sm" />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-[#0f1b2e] text-xs font-bold text-white"
                >
                  {initials}
                </span>
              )}
              <div className="hidden text-left lg:block">
                <p
                  className="max-w-32 truncate text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {user?.fullName}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {workspace ? t(`workspaceRoles.${workspace}`) : user?.role}
                </p>
              </div>
              <ChevronDown
                className="hidden size-4 text-[var(--text-muted)] lg:block"
                aria-hidden="true"
              />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 min-w-56 rounded-xl border p-1.5"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
                boxShadow: "var(--shadow-lg)",
              }}
              align="end"
              sideOffset={8}
            >
              <div className="px-3 py-2.5">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {user?.fullName}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {user?.email}
                </p>
              </div>
              <DropdownMenu.Separator
                className="my-1 h-px"
                style={{ background: "var(--border-subtle)" }}
              />
              {/* Task 45 §13.3: quick workspace switcher. Entries mirror the
                  server-computed dashboardCapabilities — the Tenant entry only
                  appears when the backend confirms a qualifying tenancy, and
                  switching never changes the signed-in user identity. */}
              {workspaces.length > 0 && (
                <>
                  <DropdownMenu.Label
                    className="px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {t("workspaces")}
                  </DropdownMenu.Label>
                  {workspaces.map((role) => {
                    const current = role === workspace;
                    return (
                      <DropdownMenu.Item
                        key={role}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none"
                        style={{ color: current ? "var(--primary)" : "var(--text-secondary)" }}
                        onSelect={() => router.push(ROLE_DASHBOARD_ROUTES[role])}
                      >
                        <LayoutDashboard
                          className="h-4 w-4"
                          style={{ color: "var(--text-muted)" }}
                        />
                        {t(`workspaceRoles.${role}`)}
                        {current && (
                          <span
                            className="ml-auto text-[11px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {t("workspaceCurrent")}
                          </span>
                        )}
                      </DropdownMenu.Item>
                    );
                  })}
                  <DropdownMenu.Separator
                    className="my-1 h-px"
                    style={{ background: "var(--border-subtle)" }}
                  />
                </>
              )}
              <DropdownMenu.Item
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none"
                style={{ color: "var(--text-secondary)" }}
                onSelect={() =>
                  router.push(
                    workspace === "admin" ? workspaceHref("admin", "/settings") : "/account",
                  )
                }
              >
                {workspace === "admin" ? (
                  <Settings className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                ) : (
                  <UserRound className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                )}
                {workspace === "admin" ? t("systemSettings") : t("accountProfile")}
              </DropdownMenu.Item>
              {assistantAvailable && (
                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none"
                  style={{ color: "var(--text-secondary)" }}
                  onSelect={() => router.push("/assistant")}
                >
                  <Sparkles className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                  {t("assistant")}
                </DropdownMenu.Item>
              )}
              {installWay && (
                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none"
                  style={{ color: "var(--text-secondary)" }}
                  onSelect={() => openInstall(true)}
                >
                  <Download className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                  {tPwa("menu")}
                </DropdownMenu.Item>
              )}
              <DropdownMenu.Item
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none"
                style={{ color: "var(--danger)" }}
                onSelect={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                {t("logout")}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
