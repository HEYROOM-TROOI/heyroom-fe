"use client";

import { ArrowUpRight, Info } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AiToolResult } from "@/api/models/aiToolResult";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { formatVND } from "@/lib/i18n/format";

export type RefusalCode = "OUT_OF_SCOPE" | "NO_DATA" | "NOT_PERMITTED" | "NEEDS_CLARIFICATION";

export interface UiMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  toolResults?: AiToolResult[];
  refusal?: RefusalCode | null;
}

function rentRange(
  item: { min_rent: number | null; max_rent: number | null },
  locale: AppLocale,
) {
  if (item.min_rent == null && item.max_rent == null) return null;
  if (item.min_rent != null && item.max_rent != null && item.min_rent !== item.max_rent) {
    return `${formatVND(item.min_rent, locale)} – ${formatVND(item.max_rent, locale)}`;
  }
  return formatVND(item.min_rent ?? item.max_rent, locale);
}

function ListingCard({
  item,
}: {
  item: NonNullable<AiToolResult["display"]["items"]>[number];
}) {
  const t = useTranslations("assistant.card");
  const locale = useLocale() as AppLocale;
  const rent = rentRange(item, locale);
  const area =
    item.area_range && item.area_range.min === item.area_range.max
      ? `${item.area_range.min} m²`
      : item.area_range
        ? `${item.area_range.min} – ${item.area_range.max} m²`
        : null;
  return (
    <li>
      <Link
        href={`/find-room/listing/${encodeURIComponent(item.slug)}`}
        className="group flex flex-col gap-1 border border-[#e8e2d8] bg-[#fffefa] p-3.5 transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900 group-hover:text-[#123b70]">
            {item.title}
          </span>
          <ArrowUpRight
            className="mt-0.5 size-4 shrink-0 text-slate-400 transition group-hover:text-[#123b70]"
            aria-hidden="true"
          />
        </span>
        <span className="text-xs text-slate-500">{item.address}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600">
          <span className="font-semibold text-[#b85e15]">{rent ?? t("rentContact")}</span>
          {area ? <span>{area}</span> : null}
          <span>{t("vacant", { count: item.vacant_room_count })}</span>
        </span>
      </Link>
    </li>
  );
}

export function MessageItem({ message }: { message: UiMessage }) {
  const t = useTranslations("assistant");
  const isUser = message.role === "USER";
  const cards = message.toolResults?.flatMap((result) =>
    result.display?.type === "listing_cards" ? result.display.items : [],
  );
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div
        className={
          isUser
            ? "max-w-[85%] rounded-2xl rounded-br-sm bg-[#123b70] px-4 py-3 text-sm leading-6 text-white sm:max-w-[70%]"
            : "w-full max-w-[85%] text-sm sm:max-w-[75%]"
        }
      >
        <p
          className={
            isUser ? "whitespace-pre-line" : "leading-6 whitespace-pre-line text-slate-800"
          }
        >
          {message.content}
        </p>
        {cards && cards.length > 0 && (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {cards.map((item) => (
              <ListingCard key={item.slug} item={item} />
            ))}
          </ul>
        )}
        {message.refusal && (
          <p className="mt-2 flex items-start gap-2 border-l-2 border-amber-400 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t(`refusal.${message.refusal}`)}
              {message.refusal === "NO_DATA" && (
                <>
                  {" "}
                  <Link
                    href="/find-room"
                    className="font-semibold underline underline-offset-2"
                  >
                    {t("unavailable.browse")}
                  </Link>
                </>
              )}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
