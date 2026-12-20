"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Headset,
  House,
  KeyRound,
  Maximize2,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAiConversationMessages, useAiConversations } from "@/lib/api/assistant";
import { useInbox, type ConversationKind, type InboxItem } from "@/lib/api/messaging";
import { cn } from "@/lib/utils";
import { ConversationView } from "./ConversationView";
import { messagesHref, PERSONAL_INBOX } from "./messages-href";
import { useMessagingDock } from "./messaging-dock";
import { SupportDialog } from "./SupportDialog";

/** A tile per conversation kind (no listing photo in the inbox payload): icon, colours, label key. */
const KIND_TILE: Record<
  ConversationKind,
  { Icon: typeof House; tile: string; label: string }
> = {
  INQUIRY: { Icon: House, tile: "bg-[#fdf1e6] text-[#b85e15]", label: "inquiry" },
  TENANT_DIRECT: { Icon: KeyRound, tile: "bg-[#edf3fb] text-[#123b70]", label: "rental" },
  PROPERTY_GROUP: { Icon: Users, tile: "bg-[#e9f7ef] text-[#15803d]", label: "group" },
  SUPPORT: { Icon: Headset, tile: "bg-[#fdf1e6] text-[#b85e15]", label: "support" },
};

type Filter = "all" | "inquiry" | "rental" | "support";
const FILTERS: Filter[] = ["all", "inquiry", "rental", "support"];
const inFilter = (kind: ConversationKind, filter: Filter) =>
  filter === "all" ||
  (filter === "inquiry" && kind === "INQUIRY") ||
  (filter === "rental" && (kind === "TENANT_DIRECT" || kind === "PROPERTY_GROUP")) ||
  (filter === "support" && kind === "SUPPORT");

/** Today → 11:15, otherwise 20/12. */
function shortTime(value: string, locale: string): string {
  const date = new Date(value);
  const today = new Date().toDateString() === date.toDateString();
  return today
    ? date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
}

const iconLink =
  "inline-flex size-9 items-center justify-center rounded-full text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

function KindTile({
  kind,
  size = "md",
}: {
  kind: ConversationKind;
  size?: "xs" | "sm" | "md";
}) {
  const { Icon, tile } = KIND_TILE[kind];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl",
        size === "md" ? "size-11" : size === "sm" ? "size-9" : "size-8 rounded-lg",
        tile,
      )}
      aria-hidden
    >
      <Icon className={size === "md" ? "size-5" : size === "sm" ? "size-4" : "size-3.5"} />
    </span>
  );
}

function DockRow({ item, onOpen }: { item: InboxItem; onOpen: () => void }) {
  const t = useTranslations("messaging");
  const locale = useLocale();
  const chip =
    item.kind === "SUPPORT"
      ? t(`status.${item.status}`)
      : t(`dock.kinds.${KIND_TILE[item.kind].label}`);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 border-b border-[#f2ede5] px-3 py-3 text-left transition last:border-b-0 hover:bg-[#faf7f1] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]"
    >
      <KindTile kind={item.kind} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span
            className={cn(
              "truncate text-sm text-slate-900",
              item.unread_count ? "font-semibold" : "font-medium",
            )}
          >
            {item.title}
          </span>
          {item.last_message_at ? (
            <span className="ml-auto shrink-0 text-[11px] text-slate-400">
              {shortTime(item.last_message_at, locale)}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="shrink-0 rounded-md bg-[#f7f3ec] px-1.5 text-[10px] leading-4 font-semibold text-[#6b5f4e]">
            {chip}
          </span>
          <span
            className={cn(
              "truncate text-xs",
              item.unread_count ? "font-semibold text-slate-800" : "text-slate-500",
            )}
          >
            {item.last_message_preview ?? t("inbox.noMessages")}
          </span>
        </span>
      </span>
      {item.unread_count ? (
        <span className="min-w-5 shrink-0 rounded-full bg-[#123b70] px-1.5 text-center text-[11px] leading-5 font-semibold text-white">
          {item.unread_count > 99 ? "99+" : item.unread_count}
        </span>
      ) : null}
    </button>
  );
}

/** "Cần người hỗ trợ?": opens a HeyRoom support conversation and shows it in the panel. */
function SupportCard() {
  const t = useTranslations("messaging.dock");
  const show = useMessagingDock((state) => state.show);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-[#d6cdbd] bg-white p-3 text-left transition hover:border-[#123b70]"
      >
        <KindTile kind="SUPPORT" size="sm" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-[#123b70]">{t("needHelp")}</span>
          <span className="block text-xs text-slate-500">{t("needHelpText")}</span>
        </span>
      </button>
      {open ? (
        <SupportDialog open={open} onOpenChange={setOpen} onOpened={(id) => show(id)} />
      ) : null}
    </>
  );
}

/**
 * Rumi's "Tin nhắn" tab: your own conversations (scope=personal) with search and kind filters, opened in the
 * panel; ⤢ goes to the full page. On a phone the tab only points to the page (INBOX_PLACEMENT step 2).
 */
export function DockMessages() {
  const t = useTranslations("messaging.dock");
  const tm = useTranslations("messaging");
  const conversationId = useMessagingDock((state) => state.conversationId);
  const show = useMessagingDock((state) => state.show);
  const inbox = useInbox({ scope: "personal" });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const items = useMemo(() => {
    const all = inbox.data?.pages.flatMap((page) => page.data?.items ?? []) ?? [];
    const needle = search.trim().toLocaleLowerCase();
    return all.filter(
      (item) =>
        inFilter(item.kind, filter) &&
        (!needle ||
          [item.title, item.subtitle, item.last_message_preview].some((text) =>
            text?.toLocaleLowerCase().includes(needle),
          )),
    );
  }, [inbox.data, search, filter]);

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
                <p className="flex items-center gap-2 border-b border-[#d9e4f3] bg-[#edf3fb] px-4 py-2 text-xs text-[#123b70]">
                  <UserRound className="size-3.5 shrink-0" aria-hidden />
                  {t("humanNotice")}
                </p>
              ) : null
            }
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-[#fffefa] p-3">
            <label className="flex items-center gap-2 rounded-xl border border-[#ece6dc] bg-white px-3 py-2 focus-within:border-[#123b70]">
              <Search className="size-4 shrink-0 text-slate-400" aria-hidden />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("search")}
                aria-label={t("search")}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("search")}>
              {FILTERS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                    filter === key
                      ? "border-[#123b70] bg-[#123b70] text-white"
                      : "border-[#ece6dc] bg-white text-slate-600 hover:border-[#123b70]",
                  )}
                >
                  {t(`filters.${key}`)}
                </button>
              ))}
            </div>
            {inbox.isLoading ? (
              <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
            ) : items.length ? (
              <div className="overflow-hidden rounded-2xl border border-[#ece6dc] bg-white">
                {items.map((item) => (
                  <DockRow key={item.id} item={item} onOpen={() => show(item.id)} />
                ))}
                {inbox.hasNextPage ? (
                  <button
                    type="button"
                    onClick={() => void inbox.fetchNextPage()}
                    className="w-full py-2.5 text-xs font-semibold text-[#123b70] hover:bg-[#faf7f1]"
                  >
                    {tm("inbox.loadMore")}
                  </button>
                ) : null}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-[#e8e2d8] bg-white px-4 py-8 text-center text-sm text-slate-500">
                {search || filter !== "all" ? t("noMatch") : tm("inbox.emptyText")}
              </p>
            )}
            <div className="mt-auto">
              <SupportCard />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/**
 * On Rumi's AI tab, a slim notice under the header when one of your own conversations has unread messages
 * (a landlord replied, staff answered): people stay out of the AI thread, and the notice goes once read or
 * dismissed — like an in-app message preview, not a list.
 */
export function UnreadBanner() {
  const t = useTranslations("messaging.dock");
  const show = useMessagingDock((state) => state.show);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const item = useInbox({ scope: "personal" })
    .data?.pages.flatMap((page) => page.data?.items ?? [])
    .find((row) => row.unread_count > 0);
  const key = item ? `${item.id}:${item.last_message_at}` : null;
  if (!item || dismissed === key) return null;
  return (
    <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 flex shrink-0 items-center gap-2.5 border-b border-[#ece6dc] bg-white py-2 pr-1.5 pl-3">
      <KindTile kind={item.kind} size="xs" />
      <button
        type="button"
        onClick={() => show(item.id)}
        className="min-w-0 flex-1 text-left focus-visible:outline-none"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#123b70]">
          <span className="size-1.5 rounded-full bg-[#dc2626]" aria-hidden />
          {t("newMessage")}
        </span>
        <span className="block truncate text-xs text-slate-700">
          <span className="font-semibold">{item.title}</span>
          {item.last_message_preview ? ` · ${item.last_message_preview}` : ""}
        </span>
      </button>
      <button
        type="button"
        onClick={() => show(item.id)}
        className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-[#123b70] transition hover:bg-[#edf3fb]"
      >
        {t("view")}
      </button>
      <button
        type="button"
        onClick={() => setDismissed(key)}
        aria-label={t("dismiss")}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}

/** How many of your latest questions to Rumi travel with a handover. */
const HANDOVER_QUESTIONS = 3;

/**
 * Under Rumi's composer: the AI disclaimer and "Gặp nhân viên HeyRoom", which opens a support conversation that
 * starts with what you asked Rumi, so the person does not ask again; it then opens in the "Tin nhắn" tab.
 */
export function RumiFooter({ signedIn }: { signedIn: boolean }) {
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
    <div className="flex items-center justify-between gap-2 px-1.5 pt-1.5 text-[11px] text-slate-500">
      <span>{t("aiDisclaimer")}</span>
      {signedIn ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 font-semibold text-[#123b70] hover:underline"
        >
          <Headset className="size-3.5" aria-hidden /> {t("handover")}
        </button>
      ) : null}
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
    </div>
  );
}
