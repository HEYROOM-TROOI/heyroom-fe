"use client";

import { useTranslations } from "next-intl";
import { MessagesSquare, Pin } from "lucide-react";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import type { InboxItem } from "@/lib/api/messaging";

/** The conversation list (left column). */
export function InboxList({
  items,
  selectedId,
  onSelect,
  loading,
  hasMore,
  onLoadMore,
}: {
  items: InboxItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}) {
  const t = useTranslations("messaging");
  const fmt = useFormat();

  if (loading) return <div className="m-3 h-40 animate-pulse rounded-2xl bg-slate-100" />;
  if (!items.length) {
    return (
      <div className="m-3 flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-14 text-center">
        <MessagesSquare className="size-10 text-slate-300" aria-hidden />
        <p className="mt-3 font-semibold text-slate-800">{t("inbox.emptyTitle")}</p>
        <p className="mt-1 max-w-md text-sm text-slate-500">{t("inbox.emptyText")}</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col">
      {items.map((item) => {
        const selected = item.id === selectedId;
        const closed = item.status === "CLOSED" || item.status === "RESOLVED";
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "flex w-full items-start gap-3 border-b border-[#f0ebe2] px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]",
                selected ? "bg-[#edf3fb]" : "hover:bg-slate-50",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {item.pinned ? (
                    <Pin
                      className="size-3.5 shrink-0 text-[#b85e15]"
                      aria-label={t("inbox.pinned")}
                    />
                  ) : null}
                  <span
                    className={cn(
                      "truncate text-sm",
                      item.unread_count
                        ? "font-semibold text-slate-900"
                        : "font-medium text-slate-800",
                    )}
                  >
                    {item.title}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500">
                  {item.kind === "SUPPORT" && item.support_category
                    ? `${t(`categories.${item.support_category}`)} · ${t(`status.${item.status}`)}`
                    : (item.subtitle ?? t(`kinds.${item.kind}`))}
                  {closed && item.kind !== "SUPPORT" ? ` · ${t("inbox.closed")}` : ""}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-600">
                  {item.last_message_preview ?? t("inbox.noMessages")}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {item.last_message_at ? (
                  <span className="text-[11px] text-slate-400">
                    {fmt.dateTime(item.last_message_at)}
                  </span>
                ) : null}
                {item.unread_count ? (
                  <span className="min-w-5 rounded-full bg-[#123b70] px-1.5 text-center text-[11px] leading-5 font-semibold text-white">
                    {item.unread_count > 99 ? "99+" : item.unread_count}
                  </span>
                ) : null}
              </div>
            </button>
          </li>
        );
      })}
      {hasMore ? (
        <li className="p-3 text-center">
          <button
            type="button"
            onClick={onLoadMore}
            className="text-xs font-semibold text-[#123b70] hover:underline"
          >
            {t("inbox.loadMore")}
          </button>
        </li>
      ) : null}
    </ul>
  );
}
