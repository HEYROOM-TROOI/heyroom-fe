"use client";

import { Bell, LogOut, Settings, UserRound } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useAuthStore } from "@/lib/stores";
import { useInvalidate } from "@/lib/query/invalidate";
import { useLogout } from "@api/endpoints/authentication";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useRouter, usePathname } from "@/i18n/navigation";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("navigation.header");
  const { user, clearAuth } = useAuthStore();
  const workspace = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const logoutMutation = useLogout();
  const invalidate = useInvalidate();
  const inputRef = useRef<HTMLInputElement>(null);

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
      className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-6"
      style={{
        borderColor: "var(--border)",
        background: "var(--surface)",
      }}
    >
      {/* Left: Toggle + Search */}
      <div className="flex items-center gap-4"></div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <LanguageSwitcher variant="dark" />

        {/* Notification */}
        <button
          aria-label={t("notifications")}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors"
          style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
          }}
        >
          <Bell className="h-5 w-5" />
          <span
            className="absolute top-2 right-2 h-2 w-2 rounded-full"
            style={{ background: "var(--danger)" }}
          />
        </button>

        {/* User Dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex items-center gap-2.5 rounded-full transition-opacity outline-none hover:opacity-80">
              <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
              <div className="hidden text-left lg:block">
                <p
                  className="max-w-32 truncate text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {user?.fullName}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {user?.role}
                </p>
              </div>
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
