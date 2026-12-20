"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Bell, BellRing, CheckCheck, SlidersHorizontal } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { useGetUnreadNotificationCount } from "@/api/endpoints/notifications";
import type { NotificationInboxItem } from "@/api/models";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui";
import { NotificationList } from "@/components/notifications/NotificationList";
import { safeDeepLink } from "@/components/notifications/notification-meta";
import {
  useNotificationActions,
  useNotificationInbox,
  type InboxTab,
} from "@/components/notifications/use-notification-inbox";
import { useWebPush } from "@/components/notifications/use-web-push";
import { cn } from "@/lib/utils";

const PUSH_PROMPT_DISMISSED = "heyroom:push-prompt-dismissed";

/**
 * Header bell (DESIGN 2026-12-20 §7.1): unread badge (orange while something needs the user), tabs
 * Needs you / All, the latest notices grouped by day, a dismissible web-push prompt (the browser
 * permission prompt only opens after a click), and a link to the full notification centre.
 */
export function NotificationBell({
  tone = "dashboard",
  viewAllHref = "/notifications",
}: {
  /** "light"/"dark": public site header over a photo / on white. */
  tone?: "dashboard" | "light" | "dark";
  viewAllHref?: string;
} = {}) {
  const t = useTranslations("notifications.center");
  const tBell = useTranslations("notifications.bell");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<InboxTab>("all");
  // Read on first render: the prompt lives inside the popover, which never renders on the server.
  const [promptDismissed, setPromptDismissed] = useState(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem(PUSH_PROMPT_DISMISSED) === "1",
  );
  const push = useWebPush();

  const { data: unreadData } = useGetUnreadNotificationCount({
    // 15 s while the tab is visible (TanStack pauses intervals in background tabs) plus a refetch on focus.
    query: {
      enabled: isAuthenticated,
      refetchInterval: 15_000,
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
    },
  });
  const unreadCount = unreadData?.data?.count ?? 0;
  const actionCount = unreadData?.data?.action_count ?? 0;
  const inbox = useNotificationInbox({ tab, pageSize: 8, enabled: open });
  const { markRead, markAll } = useNotificationActions();

  const handleOpenChange = (next: boolean) => {
    // Open on what needs the user when there is something; otherwise everything.
    if (next) setTab(actionCount > 0 ? "action" : "all");
    setOpen(next);
  };
  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };
  const openItem = (item: NotificationInboxItem) => {
    if (!item.read_at) markRead.mutate(item.id);
    const link = safeDeepLink(item.deep_link);
    if (link) go(link);
    else setOpen(false);
  };
  const dismissPrompt = () => {
    window.localStorage.setItem(PUSH_PROMPT_DISMISSED, "1");
    setPromptDismissed(true);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={
            unreadCount > 0
              ? tBell("openAriaUnread", { count: unreadCount })
              : tBell("openAria")
          }
          className={cn(
            "relative flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            tone === "dashboard" && "h-10 w-10 rounded-lg border",
            tone === "dark" &&
              "hover:text-brand-navy focus-visible:outline-brand-navy size-11 rounded-full text-slate-700 hover:bg-slate-100",
            tone === "light" &&
              "size-11 rounded-full text-white hover:bg-white/10 focus-visible:outline-white",
          )}
          style={
            tone === "dashboard"
              ? { color: "var(--text-muted)", borderColor: "var(--border)" }
              : undefined
          }
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              className={cn(
                "absolute flex items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white ring-2 ring-white",
                actionCount > 0 ? "bg-brand-orange" : "bg-brand-navy",
                tone === "dashboard"
                  ? "-top-1.5 -right-1.5 h-5 min-w-5"
                  : "h-[18px] min-w-[18px]",
              )}
              // Public header: sit on the bell's top-right corner.
              style={tone === "dashboard" ? undefined : { top: 6, left: 23 }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="border-brand-line bg-brand-cream w-[min(400px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl p-0 text-slate-800 shadow-[0_18px_48px_-24px_rgba(15,23,42,0.42)]"
      >
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <p className="text-[15px] font-semibold">{tBell("title")}</p>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<CheckCheck className="h-4 w-4" />}
                disabled={markAll.isPending}
                onClick={() =>
                  markAll.mutate(undefined, {
                    onError: (error) => toast.apiError(error, t("markAllError")),
                  })
                }
              >
                {t("markAllShort")}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("settingsLink")}
              title={t("settingsLink")}
              onClick={() => go(`${viewAllHref}#notification-settings`)}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div role="tablist" className="flex gap-1.5 px-3 pb-2.5">
          {(["action", "all"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors",
                tab === value
                  ? "bg-brand-navy text-white"
                  : "text-slate-500 hover:bg-slate-100",
              )}
            >
              {t(`tabs.${value}`)}
              {value === "action" && actionCount > 0 ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] leading-[17px]",
                    tab === value ? "text-brand-navy bg-white" : "bg-brand-orange text-white",
                  )}
                >
                  {actionCount}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="bg-brand-line-soft h-px" />

        <div className="max-h-[min(440px,60vh)] overflow-y-auto">
          {push.permission === "default" && !promptDismissed ? (
            <div className="border-brand-line m-3 flex gap-3 rounded-xl border bg-white px-3 py-2.5">
              <span
                className="bg-ntf-rental-bg text-ntf-rental flex size-[30px] shrink-0 items-center justify-center rounded-lg"
                aria-hidden
              >
                <BellRing className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-slate-800">{t("push.title")}</p>
                <p className="text-xs text-slate-500">{t("push.body")}</p>
                <div className="mt-2 flex gap-1.5">
                  <Button
                    size="sm"
                    onClick={async () => {
                      if (await push.enable()) dismissPrompt();
                    }}
                    disabled={push.busy}
                  >
                    {t("push.enable")}
                  </Button>
                  <Button size="sm" variant="outline" onClick={dismissPrompt}>
                    {t("push.later")}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {inbox.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : inbox.rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
              <CheckCheck className="size-7 text-slate-300" aria-hidden />
              <p className="text-sm font-medium text-slate-700">
                {t(tab === "action" ? "empty.actionTitle" : "empty.allTitle")}
              </p>
            </div>
          ) : (
            <div className="pb-1">
              <NotificationList rows={inbox.rows} onOpen={openItem} />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => go(viewAllHref)}
          className="border-brand-line-soft text-brand-navy block w-full cursor-pointer border-t px-4 py-2.5 text-center text-[13px] font-semibold hover:bg-black/[0.03]"
        >
          {t("viewAll")}
        </button>
      </PopoverContent>
    </Popover>
  );
}
