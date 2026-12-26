"use client";

import Image from "next/image";
import { PublicMegaMenu, PublicMegaMenuMobile } from "./PublicMegaMenu";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  Download,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { MessagesHeaderLink } from "@/components/messaging/MessagesHeaderLink";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useAiCapabilities } from "@/lib/api/assistant";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { LegalProfileReminder } from "@/components/account/LegalProfileReminder";
import { NotificationBell } from "@/components/layout/notification-bell";
import { useLogout } from "@/api/endpoints/authentication";
import { useInstallSheet, useInstallWay } from "@/lib/pwa/install";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

function AccountMenu({
  onNavigate,
  tone = "dark",
}: {
  onNavigate?: () => void;
  tone?: "light" | "dark";
}) {
  const t = useTranslations("public.header.account");
  const tPwa = useTranslations("pwa.install");
  const installWay = useInstallWay();
  const openInstall = useInstallSheet((state) => state.setOpen);
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();
  const capabilities = user?.dashboardCapabilities ?? [];
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const assistantQuery = useAiCapabilities(isHydrated && !!user);
  const assistantAvailable =
    !!assistantQuery.data?.data?.enabled && (assistantQuery.data.data.tools?.length ?? 0) > 0;

  const dashboardLabels: Record<UserRole, string> = {
    admin: t("dashboardAdmin"),
    owner: t("dashboardOwner"),
    staff: t("dashboardStaff"),
    tenant: t("dashboardTenant"),
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Clear the local session even when the server session has already expired.
    } finally {
      // Drop cached private data so an account switch cannot reuse it.
      queryClient.clear();
      clearAuth();
      onNavigate?.();
      router.replace("/");
    }
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={t("accountAria", { name: user?.fullName ?? t("fallbackName") })}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 rounded-md px-1.5 text-left text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            tone === "light"
              ? "text-white hover:text-white/80 focus-visible:outline-white"
              : "text-slate-700 hover:text-[#123b70] focus-visible:outline-[#123b70]",
          )}
        >
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" className="size-8" />
          <span
            className={cn(
              "hidden max-w-36 truncate text-base font-semibold sm:inline lg:hidden 2xl:inline",
              tone === "light" ? "text-white" : "text-slate-800",
            )}
          >
            {user?.fullName ?? t("fallbackName")}
          </span>
          <ChevronDown
            className={cn("size-4", tone === "light" ? "text-white" : "text-slate-500")}
            aria-hidden="true"
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-[70] min-w-64 rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-1.5 text-slate-800 shadow-[0_18px_48px_-24px_rgba(15,23,42,0.42)] outline-none"
        >
          <div className="px-3 py-3">
            <p className="truncate text-sm font-semibold">{user?.fullName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-[#eee8de]" />
          <DropdownMenu.Item asChild>
            <Link
              href="/account"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <UserRound className="size-4 text-slate-500" /> {t("profile")}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link
              href="/account/favorites"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <Heart className="size-4 text-slate-500" /> {t("favorites")}
            </Link>
          </DropdownMenu.Item>
          {assistantAvailable && (
            <DropdownMenu.Item asChild>
              <Link
                href="/assistant"
                onClick={onNavigate}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
              >
                <Sparkles className="size-4 text-slate-500" /> {t("assistant")}
              </Link>
            </DropdownMenu.Item>
          )}
          {installWay && (
            <DropdownMenu.Item
              onSelect={() => {
                onNavigate?.();
                openInstall(true);
              }}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <Download className="size-4 text-slate-500" /> {tPwa("menu")}
            </DropdownMenu.Item>
          )}
          {capabilities.length > 0 && (
            <DropdownMenu.Separator className="my-1 h-px bg-[#eee8de]" />
          )}
          {capabilities.map((capability) => (
            <DropdownMenu.Item key={capability} asChild>
              <Link
                href={ROLE_DASHBOARD_ROUTES[capability]}
                onClick={onNavigate}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#123b70] transition outline-none hover:bg-[#edf3fb] focus:bg-[#edf3fb]"
              >
                <LayoutDashboard className="size-4" /> {dashboardLabels[capability]}
              </Link>
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Separator className="my-1 h-px bg-[#eee8de]" />
          <DropdownMenu.Item
            onSelect={(event) => {
              event.preventDefault();
              void handleLogout();
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#9b3f31] transition outline-none hover:bg-[#fbefec] focus:bg-[#fbefec]"
          >
            <LogOut className="size-4" /> {t("logout")}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function SignUpLink({
  tone,
  className,
  onNavigate,
}: {
  tone: "light" | "dark";
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations("public.header");
  return (
    <Link
      href="/register"
      onClick={onNavigate}
      className={cn(
        "rounded-lg px-4 py-2.5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "light"
          ? "bg-white text-[#123b70] hover:bg-white/90 focus-visible:outline-white"
          : "bg-[#123b70] text-white hover:bg-[#0d2f5b] focus-visible:outline-[#123b70]",
        className,
      )}
    >
      {t("signUp")}
    </Link>
  );
}

export function PublicSiteHeader({ overlay = false }: { overlay?: boolean }) {
  const t = useTranslations("public.header");
  const tPwa = useTranslations("pwa.install");
  const installWay = useInstallWay();
  const openInstall = useInstallSheet((state) => state.setOpen);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(Math.max(window.scrollY, document.body.scrollTop) > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, [overlay]);

  const solid = !overlay || scrolled || menuOpen || megaOpen;
  const tone = solid ? "dark" : "light";

  const handleLoginNavigation = () => {
    const currentRoute =
      typeof window === "undefined" ? pathname : `${pathname}${window.location.search}`;
    router.push(`/login?returnTo=${encodeURIComponent(currentRoute)}`);
    setMenuOpen(false);
  };

  const mobileLink = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      onClick={() => setMenuOpen(false)}
      className="rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-white"
    >
      {label}
    </Link>
  );

  return (
    <header
      data-site-header
      className={
        overlay
          ? cn(
              "fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,box-shadow,border-color] duration-300 motion-reduce:transition-none",
              solid
                ? "border-b border-slate-100 bg-white shadow-[0_2px_20px_0_rgba(0,0,0,0.1)]"
                : "border-b border-transparent bg-transparent",
            )
          : "relative z-30 border-b border-slate-100 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm"
      }
    >
      <div className="mx-auto flex max-w-[1300px] items-center justify-between gap-4 px-5 py-1.5 sm:px-8 lg:pr-8 lg:pl-0 xl:gap-6">
        <Link
          href="/"
          aria-label={t("homeAria")}
          className={cn(
            "shrink-0",
            overlay &&
              "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
          )}
        >
          <Image
            src={solid ? "/ThumnailSeo.png" : "/branding/heyroom-logo-white.png"}
            alt="HeyRoom"
            width={728}
            height={355}
            priority
            className={overlay ? "h-auto w-36" : "h-auto w-32"}
          />
        </Link>

        <PublicMegaMenu tone={tone} onOpenChange={setMegaOpen} />

        <div className="hidden shrink-0 items-center gap-3 lg:flex xl:gap-4">
          <LanguageSwitcher variant={tone === "light" ? "dark" : "minimal"} />
          {isHydrated && isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <MessagesHeaderLink tone={tone} />
              <NotificationBell tone={tone} viewAllHref="/account/notifications" />
              <AccountMenu tone={tone} />
            </div>
          ) : overlay ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleLoginNavigation}
                className={cn(
                  "rounded-lg border px-4 py-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                  tone === "light"
                    ? "border-white text-white hover:bg-white/10 focus-visible:outline-white"
                    : "border-[#123b70] text-[#123b70] hover:bg-[#123b70]/5 focus-visible:outline-[#123b70]",
                )}
              >
                {t("login")}
              </button>
              <SignUpLink tone={tone} />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLoginNavigation}
              className="rounded-md px-3 py-2.5 text-base font-semibold text-slate-700 transition-colors hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t("login")}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          {isHydrated && isAuthenticated && <MessagesHeaderLink tone={tone} />}
          {isHydrated && isAuthenticated && (
            <NotificationBell tone={tone} viewAllHref="/account/notifications" />
          )}
          <button
            type="button"
            aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full border lg:hidden",
              tone === "light"
                ? "border-white/70 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                : "border-slate-300 text-slate-800",
            )}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="public-mobile-menu"
          className={cn(
            "absolute inset-x-0 top-full border-b border-[#e8e2d8] bg-[#fbfaf7] px-5 py-4 shadow-lg lg:hidden",
            // The fixed header does not move with the page, so a long menu scrolls on its own.
            overlay && "max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain",
          )}
        >
          <nav
            aria-label={t("primaryNavAria")}
            className="mx-auto flex max-w-7xl flex-col gap-1"
          >
            {mobileLink("/", t("home"))}
            <PublicMegaMenuMobile onNavigate={() => setMenuOpen(false)} />
            {mobileLink("/pricing", t("pricing"))}
            <PublicMegaMenuMobile part="about" onNavigate={() => setMenuOpen(false)} />
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
              <LanguageSwitcher variant="minimal" />
              {isHydrated && isAuthenticated ? (
                <AccountMenu onNavigate={() => setMenuOpen(false)} />
              ) : (
                <button
                  type="button"
                  onClick={handleLoginNavigation}
                  className="rounded-md px-3 py-3 text-left text-base font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  {t("login")}
                </button>
              )}
              {installWay && !(isHydrated && isAuthenticated) && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openInstall(true);
                  }}
                  className="flex items-center gap-2 rounded-md px-3 py-3 text-left text-base font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  <Download className="size-5 text-[#b85e15]" aria-hidden /> {tPwa("menu")}
                </button>
              )}
              {overlay && !(isHydrated && isAuthenticated) && (
                <SignUpLink
                  tone="dark"
                  className="text-center"
                  onNavigate={() => setMenuOpen(false)}
                />
              )}
            </div>
          </nav>
        </div>
      )}
      <FloatingAssistant />
      {isHydrated && isAuthenticated && <LegalProfileReminder />}
    </header>
  );
}
