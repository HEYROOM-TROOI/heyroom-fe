"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Headset, Maximize2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAiConversationMessages, useAiConversations } from "@/lib/api/assistant";
import { useInbox } from "@/lib/api/messaging";
import { ConversationView } from "./ConversationView";
import { InboxList } from "./InboxList";
import { messagesHref, PERSONAL_INBOX } from "./messages-href";
import { useMessagingDock } from "./messaging-dock";
import { SupportDialog } from "./SupportDialog";

const iconLink =
  "inline-flex size-9 items-center justify-center rounded-full text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

/**
 * Rumi's "Tin nhắn" tab: your own conversations (scope=personal), opened in the panel; ⤢ goes to the full page.
 * On a phone the tab only points to the page (INBOX_PLACEMENT step 2).
 */
export function DockMessages() {
  const t = useTranslations("messaging.dock");
  const conversationId = useMessagingDock((state) => state.conversationId);
  const show = useMessagingDock((state) => state.show);
  const inbox = useInbox({ scope: "personal" });
  const items = inbox.data?.pages.flatMap((page) => page.data?.items ?? []) ?? [];

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center sm:hidden">
        <p className="text-sm text-slate-600">{t("phoneHint")}</p>
        <Link
          href={PERSONAL_INBOX}
          className="text-sm font-semibold text-[#123b70] underline underline-offset-4"
        >
          {t("openPage")}
        </Link>
      </div>
      <div className="hidden min-h-0 flex-1 flex-col sm:flex">
        {conversationId ? (
          <ConversationView
            key={conversationId}
            conversationId={conversationId}
            onBack={() => show(null)}
            backAlways
            headerActions={(c) => (
              <Link
                href={messagesHref(c.id)}
                aria-label={t("openFull")}
                title={t("openFull")}
                className={iconLink}
              >
                <Maximize2 className="size-4" aria-hidden />
              </Link>
            )}
            belowHeader={(c) =>
              c.kind === "SUPPORT" ? (
                <p className="border-b border-[#e8e2d8] bg-[#edf3fb] px-4 py-2 text-xs text-[#123b70]">
                  {t("humanNotice")}
                </p>
              ) : null
            }
          />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <InboxList
              items={items}
              selectedId={null}
              onSelect={(id) => show(id)}
              loading={inbox.isLoading}
              hasMore={!!inbox.hasNextPage}
              onLoadMore={() => void inbox.fetchNextPage()}
            />
          </div>
        )}
      </div>
    </>
  );
}

/** How many of your latest questions to Rumi travel with a handover. */
const HANDOVER_QUESTIONS = 3;

/**
 * "Gặp nhân viên HeyRoom" under Rumi's chat: opens a support conversation that starts with what you asked Rumi,
 * so the person does not ask again; it then opens in the "Tin nhắn" tab.
 */
export function RumiHandover() {
  const t = useTranslations("messaging.dock");
  const show = useMessagingDock((state) => state.show);
  const [open, setOpen] = useState(false);
  // Same queries (and cache) as AssistantChat: the current Rumi conversation and its messages.
  const latest = useAiConversations(open, 1, 1).data?.data?.rows?.[0]?.id ?? null;
  const rows = useAiConversationMessages(latest, open, 50).data?.data?.rows ?? [];
  const asked = rows
    .filter((row) => row.role === "USER" && row.content)
    .slice(-HANDOVER_QUESTIONS)
    .map((row) => `• ${row.content}`);
  const initialBody = asked.length ? `\n\n${t("askedRumi")}\n${asked.join("\n")}` : "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full shrink-0 items-center justify-center gap-2 border-t border-[#e8e2d8] bg-[#fffefa] px-4 py-2 text-xs font-semibold text-[#123b70] transition hover:bg-[#edf3fb]"
      >
        <Headset className="size-4" aria-hidden /> {t("handover")}
      </button>
      {open ? (
        <SupportDialog
          key={initialBody}
          open={open}
          onOpenChange={setOpen}
          initialBody={initialBody}
          title={t("handover")}
          onOpened={(id) => show(id)}
        />
      ) : null}
    </>
  );
}
