"use client";

import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useUnreadCount } from "@/lib/api/messaging";
import { PERSONAL_INBOX } from "./messages-href";

/**
 * 💬 in the header, beside the bell: your own messages (asking about rooms, your rental, HeyRoom support)
 * with their unread count, from any page (INBOX_PLACEMENT 2026-12-20). Styled like NotificationBell.
 */
export function MessagesHeaderLink({
  tone = "dashboard",
}: {
  tone?: "dashboard" | "light" | "dark";
}) {
  const t = useTranslations("messaging.headerLink");
  const unread = useUnreadCount().data?.personal ?? 0;

  return (
    <Link
      href={PERSONAL_INBOX}
      aria-label={unread > 0 ? t("ariaUnread", { count: unread }) : t("aria")}
      title={t("title")}
      className={cn(
        "relative flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "dashboard" && "h-10 w-10 rounded-lg border",
        tone === "dark" &&
          "size-11 rounded-full text-slate-700 hover:bg-slate-100 hover:text-[#123b70] focus-visible:outline-[#123b70]",
        tone === "light" &&
          "size-11 rounded-full text-white hover:bg-white/10 focus-visible:outline-white",
      )}
      style={
        tone === "dashboard"
          ? { color: "var(--text-muted)", borderColor: "var(--border)" }
          : undefined
      }
    >
      <MessageCircle className="h-5 w-5" aria-hidden />
      {unread > 0 && (
        <span
          className={cn(
            "absolute flex items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white",
            tone === "dashboard"
              ? "-top-1.5 -right-1.5 h-5 min-w-5"
              : "h-[18px] min-w-[18px] ring-2 ring-white",
          )}
          style={{
            background: "var(--danger, #dc2626)",
            ...(tone === "dashboard" ? {} : { top: 6, left: 23 }),
          }}
        >
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
