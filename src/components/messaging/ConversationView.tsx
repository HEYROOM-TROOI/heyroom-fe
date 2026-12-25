"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRealtime } from "@/lib/realtime/use-realtime";
import {
  flattenMessages,
  useConversation,
  useMarkRead,
  useMessages,
  type ConversationDetail,
} from "@/lib/api/messaging";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";
import { RentalRequestButton } from "./RentalRequestButton";
import { ConversationActions } from "./ConversationActions";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

function readOnlyReason(
  c: ConversationDetail,
  t: ReturnType<typeof useTranslations>,
): string | null {
  if (c.viewer === "report_reviewer") return t("conversation.readOnlyReviewer");
  if (c.can_send) return null;
  if (c.kind === "PROPERTY_GROUP" && c.posting_mode === "STAFF_ONLY")
    return t("conversation.readOnlyStaffOnly");
  return t("conversation.readOnlyClosed");
}

/** One conversation: header, message log (AssistantChat's log), composer or the read-only reason. */
export function ConversationView({
  conversationId,
  onBack,
  backAlways = false,
  headerActions,
  belowHeader,
}: {
  conversationId: string;
  onBack?: () => void;
  /** Keep the back button at every width (Rumi's panel is one column even on wide screens). */
  backAlways?: boolean;
  headerActions?: (conversation: ConversationDetail) => ReactNode;
  belowHeader?: (conversation: ConversationDetail) => ReactNode;
}) {
  const t = useTranslations("messaging");
  const conversation = useConversation(conversationId);
  const messages = useMessages(conversationId);
  const markRead = useMarkRead(conversationId);
  const { typingIn } = useRealtime();
  const logRef = useRef<HTMLDivElement>(null);
  const items = useMemo(() => flattenMessages(messages.data), [messages.data]);
  const last = items[items.length - 1];
  const lastReadSent = useRef<string | null>(null);
  const c = conversation.data;

  // Scroll to the newest message when it changes.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [last?.id]);

  // Re-check read state when the person comes back to this tab.
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const onChange = () => setTabVisible(document.visibilityState === "visible");
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  // Mark read when the newest message is on screen and the tab is visible.
  useEffect(() => {
    if (!c || !last || last.pending || last.mine || c.viewer === "report_reviewer") return;
    if (lastReadSent.current === last.id || !tabVisible) return;
    lastReadSent.current = last.id;
    markRead.mutate(last.id);
  }, [c, last, markRead, tabVisible]);

  if (conversation.isError) {
    return <p className="p-6 text-sm text-slate-500">{t("conversation.notFound")}</p>;
  }
  if (!c) return <div className="m-4 h-40 animate-pulse rounded-2xl bg-slate-100" />;

  const reason = readOnlyReason(c, t);
  const typing = typingIn(conversationId);
  const lastMineIndex = items.map((m) => m.mine).lastIndexOf(true);
  const othersRead =
    c.kind !== "PROPERTY_GROUP" && lastMineIndex >= 0 && lastMineIndex < items.length - 1;
  const quickReplyRole =
    c.viewer === "owner" || c.viewer === "staff" || c.viewer === "admin" ? c.viewer : null;

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col" aria-label={c.title}>
      <header className="flex shrink-0 items-center gap-3 border-b border-[#e8e2d8] px-4 py-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={t("conversation.back")}
            className={`rounded-full p-1.5 text-slate-600 hover:bg-slate-100 ${backAlways ? "" : "xl:hidden"} ${focusRing}`}
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold text-slate-900">{c.title}</h2>
          <p className="truncate text-xs text-slate-500">
            {c.kind === "PROPERTY_GROUP"
              ? t("conversation.members", { count: c.members_display.length })
              : (c.subtitle ?? t(`kinds.${c.kind}`))}
          </p>
        </div>
        {c.kind === "SUPPORT" ? (
          <Badge variant={c.status === "RESOLVED" ? "success" : "info"}>
            {t(`status.${c.status}`)}
          </Badge>
        ) : null}
        {c.kind === "INQUIRY" && c.viewer === "subject" && c.status === "OPEN" ? (
          <RentalRequestButton conversationId={c.id} />
        ) : null}
        <ConversationActions conversation={c} />
        {headerActions?.(c)}
      </header>
      {belowHeader?.(c)}
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.hasNextPage ? (
          <div className="text-center">
            <button
              type="button"
              onClick={() => void messages.fetchNextPage()}
              disabled={messages.isFetchingNextPage}
              className={`min-h-9 rounded-full border border-slate-300 px-4 text-xs font-semibold text-slate-600 transition hover:border-[#123b70] hover:text-[#123b70] ${focusRing}`}
            >
              {t("conversation.loadOlder")}
            </button>
          </div>
        ) : null}
        {messages.isLoading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ) : null}
        {items.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            conversation={c}
            seen={othersRead && index === lastMineIndex}
          />
        ))}
        {typing.length ? (
          <p className="text-xs text-slate-500" aria-live="polite">
            {t("conversation.typing", { names: typing.join(", ") })}
          </p>
        ) : null}
      </div>
      {reason ? (
        <div
          role="status"
          className="shrink-0 border-t border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {reason}
        </div>
      ) : (
        <Composer conversationId={conversationId} quickReplyRole={quickReplyRole} />
      )}
    </section>
  );
}
