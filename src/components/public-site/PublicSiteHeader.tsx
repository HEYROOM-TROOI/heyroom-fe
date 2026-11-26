"use client";

import Image from "next/image";
import { BlogHeaderMenu } from "./BlogHeaderMenu";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Menu,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useAiCapabilities } from "@/lib/api/assistant";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { useLogout } from "@/api/endpoints/authentication";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/types/user";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

function AccountMenu({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("public.header.account");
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
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-1.5 text-left text-base font-medium text-slate-700 transition-colors hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" className="size-8" />
          <span className="hidden max-w-32 truncate text-base font-semibold text-slate-800 sm:inline">
            {user?.fullName ?? t("fallbackName")}
          </span>
          <ChevronDown className="size-4 text-slate-500" aria-hidden="true" />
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
          <DropdownMenu.Item asChild>
            <Link
              href="/account/contracts"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <FileText className="size-4 text-slate-500" /> {t("contracts")}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link
              href="/account/requests"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <MessageCircle className="size-4 text-slate-500" /> {t("requests")}
            </Link>
          </DropdownMenu.Item>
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

export function PublicSiteHeader() {
  const t = useTranslations("public.header");
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const links = [
    { href: "/find-room", label: t("findRoom") },
    { href: "/#dich-vu", label: t("services") },
    { href: "/blog", label: t("blog") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  const handleLoginNavigation = () => {
    const currentRoute =
      typeof window === "undefined" ? pathname : `${pathname}${window.location.search}`;
    router.push(`/login?returnTo=${encodeURIComponent(currentRoute)}`);
    setMenuOpen(false);
  };

  return (
    <header className="relative z-30 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
      <nav
        aria-label={t("primaryNavAria")}
        className="mx-auto flex max-w-[1300px] items-center justify-between px-5 py-1.5 sm:px-8 lg:pr-8 lg:pl-0"
      >
        <Link href="/" aria-label={t("homeAria")} className="shrink-0">
          <Image
            src="/ThumnailSeo.png"
            alt="HeyRoom"
            width={728}
            height={355}
            priority
            className="h-auto w-32"
          />
        </Link>

        <div className="hidden items-center gap-8 text-base font-medium text-slate-700 lg:flex">
          {links.map((link) =>
            link.href === "/blog" ? (
              <BlogHeaderMenu key={link.href} label={link.label} />
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="transition hover:text-[#b85e15] aria-[current=page]:text-[#123b70] aria-[current=page]:underline aria-[current=page]:underline-offset-8"
              >
                {link.label}
              </Link>
            ),
          )}
        </div>

        <div className="hidden items-center gap-5 lg:flex">
          <LanguageSwitcher variant="minimal" />
          {isHydrated && isAuthenticated ? (
            <AccountMenu />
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

        <button
          type="button"
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-slate-300 text-slate-800 lg:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="absolute inset-x-0 top-full border-b border-[#e8e2d8] bg-[#fbfaf7] px-5 py-4 shadow-lg lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) =>
              link.href === "/blog" ? (
                <BlogHeaderMenu
                  key={link.href}
                  label={link.label}
                  mobile
                  onNavigate={() => setMenuOpen(false)}
                />
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-white"
                >
                  {link.label}
                </Link>
              ),
            )}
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
            </div>
          </div>
        </div>
      )}
      <FloatingAssistant />
    </header>
  );
}
