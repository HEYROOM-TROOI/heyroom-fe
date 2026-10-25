"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { useLogout } from "@/api/endpoints/authentication";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types/user";
import { ROLE_DASHBOARD_ROUTES } from "@/lib/types/user";

const links = [
  { href: "/find-room", label: "Tìm trọ" },
  { href: "/#dich-vu", label: "Dịch vụ" },
  { href: "/blog", label: "Cẩm nang" },
  { href: "/#gioi-thieu", label: "Về HeyRoom" },
];

const dashboardEntries: Record<UserRole, { href: string; label: string }> = {
  admin: { href: ROLE_DASHBOARD_ROUTES.admin, label: "Dashboard quản trị" },
  owner: { href: ROLE_DASHBOARD_ROUTES.owner, label: "Dashboard chủ trọ" },
  staff: { href: ROLE_DASHBOARD_ROUTES.staff, label: "Không gian nhân viên" },
  tenant: { href: ROLE_DASHBOARD_ROUTES.tenant, label: "Không gian người thuê" },
};

function AccountMenu({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const logoutMutation = useLogout();
  const capabilities = user?.dashboardCapabilities ?? [];

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Clear the local session even when the server session has already expired.
    } finally {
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
          aria-label={`Tài khoản ${user?.fullName ?? "của bạn"}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#ddd5c8] bg-white/80 py-1.5 pr-3 pl-1.5 text-left transition hover:border-[#c6b59b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" className="size-8" />
          <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-800 sm:inline">
            {user?.fullName ?? "Tài khoản"}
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
              <UserRound className="size-4 text-slate-500" /> Hồ sơ tài khoản
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link
              href="/account/contracts"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <FileText className="size-4 text-slate-500" /> Hợp đồng của tôi
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link
              href="/account/requests"
              onClick={onNavigate}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition outline-none hover:bg-[#f5f1e9] focus:bg-[#f5f1e9]"
            >
              <MessageCircle className="size-4 text-slate-500" /> Lịch xem và yêu cầu thuê
            </Link>
          </DropdownMenu.Item>
          {capabilities.length > 0 && (
            <DropdownMenu.Separator className="my-1 h-px bg-[#eee8de]" />
          )}
          {capabilities.map((capability) => {
            const entry = dashboardEntries[capability];
            return (
              <DropdownMenu.Item key={capability} asChild>
                <Link
                  href={entry.href}
                  onClick={onNavigate}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#123b70] transition outline-none hover:bg-[#edf3fb] focus:bg-[#edf3fb]"
                >
                  <LayoutDashboard className="size-4" /> {entry.label}
                </Link>
              </DropdownMenu.Item>
            );
          })}
          <DropdownMenu.Separator className="my-1 h-px bg-[#eee8de]" />
          <DropdownMenu.Item
            onSelect={(event) => {
              event.preventDefault();
              void handleLogout();
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#9b3f31] transition outline-none hover:bg-[#fbefec] focus:bg-[#fbefec]"
          >
            <LogOut className="size-4" /> Đăng xuất
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function PublicSiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const hasOwnerAccess = (
    useAuthStore((state) => state.user?.dashboardCapabilities) ?? []
  ).includes("owner");
  const handleLoginNavigation = () => {
    const currentRoute =
      typeof window === "undefined" ? pathname : `${pathname}${window.location.search}`;
    router.push(`/login?returnTo=${encodeURIComponent(currentRoute)}`);
    setMenuOpen(false);
  };

  return (
    <header className="relative z-30 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex max-w-[1300px] items-center justify-between px-5 py-1.5 sm:px-8 lg:pr-8 lg:pl-0"
      >
        <Link href="/" aria-label="HeyRoom - Trang chủ" className="shrink-0">
          <Image
            src="/ThumnailSeo.png"
            alt="HeyRoom"
            width={728}
            height={355}
            priority
            className="h-auto w-32"
          />
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-700 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-[#b85e15]">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isHydrated && isAuthenticated ? (
            <AccountMenu />
          ) : (
            <button
              type="button"
              onClick={handleLoginNavigation}
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-[#b85e15]"
            >
              Đăng nhập
            </button>
          )}
          <Link
            href={hasOwnerAccess ? ROLE_DASHBOARD_ROUTES.owner : "/owner-application"}
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {hasOwnerAccess ? "Quản lý nhà trọ" : "Dành cho chủ trọ"}
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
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
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-white"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {isHydrated && isAuthenticated ? (
                <AccountMenu onNavigate={() => setMenuOpen(false)} />
              ) : (
                <button
                  type="button"
                  onClick={handleLoginNavigation}
                  className="rounded-full border border-slate-300 px-3 py-3 text-center text-sm font-semibold"
                >
                  Đăng nhập
                </button>
              )}
              <Link
                href={hasOwnerAccess ? ROLE_DASHBOARD_ROUTES.owner : "/owner-application"}
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-[#123b70] px-3 py-3 text-center text-sm font-semibold text-white"
              >
                {hasOwnerAccess ? "Quản lý nhà trọ" : "Dành cho chủ trọ"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
