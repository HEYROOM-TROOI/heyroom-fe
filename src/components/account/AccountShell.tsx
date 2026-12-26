"use client";

import { useEffect, useRef } from "react";
import {
  Building2,
  CheckCircle2,
  FileSignature,
  FileText,
  KeyRound,
  LayoutDashboard,
  Route,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Avatar } from "@/components/ui/avatar";
import { Link, usePathname } from "@/i18n/navigation";
import { useLegalProfile } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES } from "@/lib/types/user";
import { cn } from "@/lib/utils";

const GROUPS: Array<{
  key: "account" | "renting";
  items: Array<{ key: string; href: string; icon: LucideIcon }>;
}> = [
  {
    key: "account",
    items: [
      { key: "profile", href: "/account", icon: UserRound },
      { key: "legal", href: "/account/legal", icon: FileSignature },
      { key: "security", href: "/account/security", icon: KeyRound },
    ],
  },
  {
    key: "renting",
    items: [
      { key: "rentals", href: "/account/rentals", icon: Route },
      { key: "contracts", href: "/account/contracts", icon: FileText },
    ],
  },
];

/** Page frame of the signed-in account area: a side menu on wide screens, a scrolling tab row on phones. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("account.nav");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const legal = useLegalProfile(isHydrated && isAuthenticated).data?.data;
  const isOwner = user?.dashboardCapabilities?.includes("owner") ?? false;
  const row = useRef<HTMLDivElement>(null);

  // On a phone the current tab may start outside the row.
  useEffect(() => {
    const current = row.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (row.current && current) row.current.scrollLeft = current.offsetLeft - 20;
  }, [pathname]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-6xl px-5 pt-5 pb-14 sm:px-8 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10 lg:pt-12 lg:pb-20">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="hidden items-center gap-3 px-3 pb-6 lg:flex">
            <Avatar src={user?.avatar} name={user?.fullName} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.fullName}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <nav aria-label={t("label")}>
            <div
              ref={row}
              className="relative -mx-5 flex [scrollbar-width:none] gap-1 overflow-x-auto border-b border-[#e8e2d8] px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:space-y-6 lg:overflow-visible lg:border-0 lg:px-0"
            >
              {GROUPS.map((group) => (
                <div key={group.key} className="flex shrink-0 gap-1 lg:block lg:space-y-0.5">
                  <p className="hidden px-3 pb-1.5 text-xs font-semibold text-slate-500 lg:block">
                    {t(`groups.${group.key}`)}
                  </p>
                  {group.items.map(({ key, href, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                      <Link
                        key={key}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 shrink-0 items-center gap-2.5 border-b-2 px-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70] lg:rounded-md lg:border-b-0",
                          active
                            ? "border-[#b85e15] font-semibold text-[#123b70] lg:bg-[#e6edf7]"
                            : "border-transparent font-medium text-slate-600 hover:text-[#123b70] lg:hover:bg-[#f2eee6]",
                        )}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden />
                        {t(`items.${key}`)}
                        {key === "legal" && legal ? (
                          legal.complete ? (
                            <CheckCircle2
                              className="size-4 text-emerald-600 lg:ml-auto"
                              aria-label={t("legalDone")}
                            />
                          ) : (
                            <span className="rounded-full bg-[#b85e15] px-2 py-0.5 text-[11px] leading-4 font-semibold text-white lg:ml-auto">
                              {t("legalTodo")}
                            </span>
                          )
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </nav>
          <div className="mt-6 hidden border-t border-[#e8e2d8] pt-5 lg:block">
            <OwnerLink isOwner={isOwner} />
          </div>
        </aside>
        <div className="min-w-0 pt-8 lg:pt-0">
          {children}
          <div className="mt-8 border-t border-[#e8e2d8] pt-4 lg:hidden">
            <OwnerLink isOwner={isOwner} />
          </div>
        </div>
      </div>
      <PublicSiteFooter />
    </main>
  );
}

function OwnerLink({ isOwner }: { isOwner: boolean }) {
  const t = useTranslations("account.nav");
  const Icon = isOwner ? LayoutDashboard : Building2;
  return (
    <Link
      href={isOwner ? ROLE_DASHBOARD_ROUTES.owner : "/owner-application"}
      className="flex items-start gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-[#f2eee6] focus-visible:outline-2 focus-visible:outline-[#123b70]"
    >
      <Icon className="mt-0.5 size-4 shrink-0 text-[#b85e15]" aria-hidden />
      <span>
        <span className="block font-semibold text-[#123b70]">
          {t(isOwner ? "ownerDashboard" : "ownerApply")}
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-500">
          {t(isOwner ? "ownerDashboardHint" : "ownerApplyHint")}
        </span>
      </span>
    </Link>
  );
}
