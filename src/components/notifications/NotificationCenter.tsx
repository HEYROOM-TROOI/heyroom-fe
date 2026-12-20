"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCheck, Inbox, SlidersHorizontal } from "lucide-react";
import type { NotificationCategory, NotificationInboxItem } from "@/api/models";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui";
import { useRouter } from "@/i18n/navigation";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { NotificationList } from "./NotificationList";
import { NotificationSettings } from "./NotificationSettings";
import { CATEGORY_META, NOTIFICATION_CATEGORIES, safeDeepLink } from "./notification-meta";
import {
  useNotificationActions,
  useNotificationInbox,
  type InboxTab,
} from "./use-notification-inbox";

const TABS: InboxTab[] = ["action", "unread", "all"];
const SETTINGS_ID = "notification-settings";

/** Pill tab, written like the messaging inbox tabs. */
function Pill({
  active,
  onClick,
  children,
  ...props
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
        active ? "bg-brand-navy text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Count({ value, active }: { value: number | undefined; active: boolean }) {
  if (!value) return null;
  return (
    <span
      className={cn(
        "rounded-full px-1.5 text-[11px] leading-[17px]",
        active ? "text-brand-navy bg-white" : "bg-brand-orange text-white",
      )}
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}

/**
 * The full notification centre (DESIGN 2026-12-20 §7.2): groups on the left (chips on phones), tabs
 * Needs you / Unread / All, rows grouped by day, "Load more", and the push settings underneath.
 */
export function NotificationCenter() {
  const t = useTranslations("notifications.center");
  const router = useRouter();
  const [tab, setTab] = useState<InboxTab>("action");
  const [category, setCategory] = useState<NotificationCategory | null>(null);
  const inbox = useNotificationInbox({ tab, category });
  const { markRead, markAll } = useNotificationActions();
  const counts = inbox.counts;

  const open = (item: NotificationInboxItem) => {
    if (!item.read_at) markRead.mutate(item.id);
    const link = safeDeepLink(item.deep_link);
    if (link) router.push(link);
  };
  const toSettings = () =>
    document
      .getElementById(SETTINGS_ID)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  const emptyKey = tab === "action" ? "action" : tab === "unread" ? "unread" : "all";

  return (
    <div className="@container">
      <div className="grid gap-5 @3xl:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-label={t("groupsLabel")}
          className="border-brand-line bg-brand-cream hidden self-start rounded-2xl border p-2 @3xl:block"
        >
          <ul className="space-y-0.5">
            {[null, ...NOTIFICATION_CATEGORIES].map((value) => {
              const active = category === value;
              const meta = value ? CATEGORY_META[value] : null;
              const Icon = meta?.icon ?? Inbox;
              const unread = value ? counts?.by_category?.[value] : counts?.unread;
              return (
                <li key={value ?? "all"}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(value)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors",
                      active
                        ? "text-brand-navy bg-white font-semibold shadow-[0_0_0_1px_var(--color-brand-line)]"
                        : "text-slate-700 hover:bg-white/70",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg",
                        meta?.tile ?? "bg-ntf-rental-bg text-ntf-rental",
                      )}
                      aria-hidden
                    >
                      <Icon className="size-[15px]" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {value ? t(`category.${value}`) : t("allGroups")}
                    </span>
                    {unread ? (
                      <span className="text-brand-orange text-xs font-bold">
                        {unread > 99 ? "99+" : unread}
                      </span>
                    ) : null}
                  </button>
                  {value === null ? (
                    <hr className="border-brand-line-soft mx-1 my-1.5" />
                  ) : null}
                </li>
              );
            })}
          </ul>
          <hr className="border-brand-line-soft mx-1 my-1.5" />
          <button
            type="button"
            onClick={toSettings}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-slate-700 hover:bg-white/70"
          >
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"
              aria-hidden
            >
              <SlidersHorizontal className="size-[15px]" />
            </span>
            {t("settingsLink")}
          </button>
        </nav>

        <div className="min-w-0 space-y-5">
          <div className="border-brand-line bg-brand-cream overflow-hidden rounded-2xl border">
            <div className="border-brand-line-soft flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-3">
              <div role="tablist" className="flex gap-1.5">
                {TABS.map((value) => (
                  <Pill
                    key={value}
                    role="tab"
                    aria-selected={tab === value}
                    active={tab === value}
                    onClick={() => setTab(value)}
                  >
                    {t(`tabs.${value}`)}
                    {value !== "all" ? (
                      <Count
                        active={tab === value}
                        value={value === "action" ? counts?.action_unread : counts?.unread}
                      />
                    ) : null}
                  </Pill>
                ))}
              </div>
              {counts?.unread ? (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<CheckCheck className="size-4" />}
                  disabled={markAll.isPending}
                  onClick={() =>
                    markAll.mutate(undefined, {
                      onError: (error) => toast.apiError(error, t("markAllError")),
                    })
                  }
                >
                  {t("markAll")}
                </Button>
              ) : null}
            </div>

            <div
              className="border-brand-line-soft flex gap-1.5 overflow-x-auto border-b px-3.5 py-2.5 @3xl:hidden"
              aria-label={t("groupsLabel")}
            >
              {[null, ...NOTIFICATION_CATEGORIES].map((value) => (
                <Pill
                  key={value ?? "all"}
                  aria-pressed={category === value}
                  active={category === value}
                  onClick={() => setCategory(value)}
                >
                  {value ? t(`category.${value}`) : t("allGroups")}
                </Pill>
              ))}
            </div>

            {inbox.isLoading ? (
              <div className="flex justify-center py-14">
                <Spinner />
              </div>
            ) : inbox.isError ? (
              <EmptyState
                className="py-12"
                title={t("loadError")}
                action={
                  <Button variant="outline" size="sm" onClick={() => void inbox.refetch()}>
                    {t("retry")}
                  </Button>
                }
              />
            ) : inbox.rows.length === 0 ? (
              <EmptyState
                className="py-12"
                icon={<CheckCheck className="text-brand-navy size-7" />}
                title={t(`empty.${emptyKey}Title`)}
                description={emptyKey === "unread" ? undefined : t(`empty.${emptyKey}Body`)}
              />
            ) : (
              <>
                <NotificationList rows={inbox.rows} onOpen={open} size="wide" />
                {inbox.hasNextPage ? (
                  <div className="border-brand-line-soft border-t p-3 text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void inbox.fetchNextPage()}
                      disabled={inbox.isFetchingNextPage}
                    >
                      {t("loadMore")}
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <NotificationSettings id={SETTINGS_ID} />
        </div>
      </div>
    </div>
  );
}
