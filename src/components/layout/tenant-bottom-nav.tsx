"use client";

import { Bell, FileText, Home, MessagesSquare, ReceiptText } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { cn } from "@/lib/utils";
import { useUnreadCount } from "@/lib/api/messaging";

export function TenantBottomNav() {
  const t = useTranslations("navigation.bottomNav");
  const pathname = usePathname();
  const unread = useUnreadCount().data?.personal ?? 0;
  const tabs = [
    {
      key: "home",
      icon: Home,
      href: workspaceHref("tenant", "/dashboard"),
      active: pathname === "/tenant/dashboard" || pathname === "/dashboard/tenant",
    },
    {
      key: "bills",
      icon: ReceiptText,
      href: workspaceHref("tenant", "/bills"),
      active: pathname.startsWith("/tenant/bills"),
    },
    {
      key: "messages",
      icon: MessagesSquare,
      href: workspaceHref("tenant", "/messages"),
      active: pathname.startsWith("/tenant/messages"),
    },
    {
      key: "contracts",
      icon: FileText,
      href: workspaceHref("tenant", "/account/contracts"),
      active: pathname.startsWith("/tenant/account/contracts"),
    },
    {
      key: "notifications",
      icon: Bell,
      href: workspaceHref("tenant", "/notifications"),
      active: pathname.startsWith("/tenant/notifications"),
    },
  ] as const;

  return (
    <nav
      data-bottom-bar
      aria-label={t("ariaLabel")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563eb]",
              tab.active ? "font-semibold text-[#2563eb]" : "font-medium text-slate-500",
            )}
          >
            <span className="relative">
              <tab.icon aria-hidden="true" className="size-[22px]" />
              {tab.key === "messages" && unread > 0 ? (
                <span className="absolute -top-1.5 -right-2.5 min-w-4 rounded-full bg-[#123b70] px-1 text-center text-[10px] leading-4 font-semibold text-white">
                  {unread > 99 ? "99+" : unread}
                </span>
              ) : null}
            </span>
            {t(tab.key)}
          </Link>
        ))}
      </div>
    </nav>
  );
}
