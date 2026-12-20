"use client";

import { useLocale, useTranslations } from "next-intl";
import type { NotificationInboxItem } from "@/api/models";
import { cn } from "@/lib/utils";
import { CATEGORY_META, categoryOf, dayBucket, groupByDay } from "./notification-meta";

/** "10:42" today and yesterday, "18/12 · 16:20" earlier (the day header already says which day), in the UI language. */
function useShortTime() {
  const locale = useLocale() === "en" ? "en-GB" : "vi-VN";
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const day = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit" });
  return (iso: string) => {
    const date = new Date(iso);
    return dayBucket(iso) === "earlier"
      ? `${day.format(date)} · ${time.format(date)}`
      : time.format(date);
  };
}

export function NotificationRow({
  item,
  onOpen,
  size = "compact",
}: {
  item: NotificationInboxItem;
  onOpen: (item: NotificationInboxItem) => void;
  size?: "compact" | "wide";
}) {
  const t = useTranslations("notifications.center");
  const shortTime = useShortTime();
  const category = categoryOf(item.category);
  const { icon: Icon, tile } = CATEGORY_META[category];
  const unread = !item.read_at;
  const chip = item.urgent
    ? category === "account"
      ? t("chip.important")
      : t("chip.overdue")
    : item.level === "action" && unread
      ? t("chip.action")
      : null;
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={cn(
        "relative flex w-full cursor-pointer gap-3 text-left transition-colors hover:bg-black/[0.03] focus-visible:bg-black/[0.04] focus-visible:outline-none",
        size === "wide" ? "px-5 py-3.5" : "px-4 py-2.5",
        unread && "bg-brand-unread",
      )}
    >
      <span
        className={cn("flex size-9 shrink-0 items-center justify-center rounded-[10px]", tile)}
        aria-hidden
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1 pr-4">
        <span
          className={cn(
            "block text-sm leading-snug text-slate-800",
            unread && "font-semibold",
            size === "wide" && "text-[15px]",
          )}
        >
          {item.title}
        </span>
        {item.body ? (
          <span
            className={cn(
              "mt-0.5 block text-[13px] text-slate-500",
              size === "wide" ? "line-clamp-3" : "line-clamp-2",
            )}
          >
            {item.body}
          </span>
        ) : null}
        <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          {chip ? (
            <span
              className={cn(
                "rounded-full px-2 text-[11px] leading-[17px] font-semibold",
                item.urgent
                  ? "bg-brand-danger-soft text-brand-danger"
                  : "bg-brand-orange-soft text-brand-orange",
              )}
            >
              {chip}
            </span>
          ) : null}
          <span>
            {[item.property_name, shortTime(item.created_at)].filter(Boolean).join(" · ")}
          </span>
        </span>
      </span>
      {unread ? (
        <span
          className="bg-brand-orange absolute top-4 right-3.5 size-2 rounded-full"
          aria-label={t("unreadDot")}
        />
      ) : null}
    </button>
  );
}

/** Rows under Today / Yesterday / Earlier headers. */
export function NotificationList({
  rows,
  onOpen,
  size = "compact",
}: {
  rows: NotificationInboxItem[];
  onOpen: (item: NotificationInboxItem) => void;
  size?: "compact" | "wide";
}) {
  const t = useTranslations("notifications.center");
  return (
    <div>
      {groupByDay(rows).map((group) => (
        <section key={group.day} aria-label={t(`day.${group.day}`)}>
          <h3
            className={cn(
              "pt-3 pb-1 text-[11px] font-bold tracking-wide text-slate-400 uppercase",
              size === "wide" ? "px-5" : "px-4",
            )}
          >
            {t(`day.${group.day}`)}
          </h3>
          <ul className={cn(size === "wide" && "divide-brand-line-soft divide-y")}>
            {group.rows.map((item) => (
              <li key={item.id}>
                <NotificationRow item={item} onOpen={onOpen} size={size} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
