"use client";

import {
  ArrowUpRight,
  DoorOpen,
  Gauge,
  GraduationCap,
  House,
  Inbox,
  Megaphone,
  MessageSquarePlus,
  Route,
  Ruler,
  SendHorizonal,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AiChatResult } from "@/api/models/aiChatResult";
import type { AiRequestResponseDataStage } from "@/api/models/aiRequestResponseDataStage";
import type { AiHistoryMessage } from "@/api/models/aiHistoryMessage";
import {
  assistantKeys,
  cancelAssistantRequest,
  deleteAssistantConversation,
  fetchAiRequest,
  postAssistantMessage,
  useAiConversationMessages,
  useAiConversations,
} from "@/lib/api/assistant";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { MessageItem, type UiMessage, type RefusalCode } from "./MessageItem";

const PENDING_KEY = "heyroom.assistant.pending";
/** The question a guest was asking when they left to sign in. */
const DRAFT_KEY = "heyroom.assistant.draft";
const MAX_MESSAGE_LENGTH = 2000;
const CURRENT_CONVERSATION_PARAMS = { page: 1, pageSize: 1 };
const MESSAGES_PAGE_SIZE = 50;

type PendingRef = { client_request_id: string; conversation_id: string | null };
type Notice = { key: string; retryText?: string } | null;

const STAGE_KEYS: Record<AiRequestResponseDataStage, string> = {
  RECEIVED: "stage.received",
  THINKING: "stage.thinking",
  TOOL_RUNNING: "stage.toolRunning",
  ANSWERING: "stage.answering",
};

function errorCode(error: unknown): string {
  const payload = error as { status?: number; data?: { errors?: { code?: string }[] | null } };
  const code = payload?.data?.errors?.[0]?.code;
  if (code) return code;
  if (payload?.status === 429) return "AI_QUOTA_EXCEEDED";
  if (payload?.status === 403) return "FORBIDDEN";
  if (payload?.status === 404) return "NOT_FOUND";
  return "INTERNAL_SERVER_ERROR";
}

function readPending(): PendingRef | null {
  try {
    const raw = typeof window !== "undefined" ? sessionStorage.getItem(PENDING_KEY) : null;
    const parsed = raw ? (JSON.parse(raw) as PendingRef) : null;
    return parsed?.client_request_id ? parsed : null;
  } catch {
    return null;
  }
}

function readDraft(): string {
  try {
    return typeof window !== "undefined" ? (sessionStorage.getItem(DRAFT_KEY) ?? "") : "";
  } catch {
    return "";
  }
}

function toUi(message: AiHistoryMessage): UiMessage {
  return {
    id: message.id,
    role: message.role as UiMessage["role"],
    content: message.content,
    toolResults: message.tool_results ?? [],
    refusal: (message.refusal?.code ?? null) as RefusalCode | null,
  };
}

/** Starter questions, "how do I start renting?" first (RUMI-GUIDE 2026-12-25). */
const STARTERS: { key: string; Icon: LucideIcon }[] = [
  { key: "suggestion4", Icon: Route },
  { key: "suggestion0", Icon: Wallet },
  { key: "suggestion1", Icon: Ruler },
  { key: "suggestion2", Icon: GraduationCap },
  { key: "suggestion3", Icon: House },
];
/** Asked from the tenant's own pages: about the room they live in, not about finding one. */
const HOME_STARTERS: typeof STARTERS = [
  { key: "home0", Icon: Wallet },
  { key: "home1", Icon: Gauge },
  { key: "home2", Icon: Wrench },
  { key: "home3", Icon: DoorOpen },
];

/** Asked from the landlord's own pages (RUMI-GUIDE phase 3). */
const OWNER_STARTERS: typeof STARTERS = [
  { key: "owner0", Icon: Inbox },
  { key: "owner1", Icon: Wallet },
  { key: "owner2", Icon: Megaphone },
  { key: "owner3", Icon: DoorOpen },
];

/**
 * `blocked`: the admin set this account's AI limit to 0 (AI-QUOTA) — input stays locked.
 * `variant="panel"` is Rumi's floating panel (INBOX_PLACEMENT step 2 redesign): a welcome card, starter cards,
 * a rounded composer; `emptyExtra` shows under the starters, `footer` under the composer.
 */
export function AssistantChat({
  blocked = false,
  variant = "page",
  firstName,
  emptyExtra,
  footer,
  workspace = null,
}: {
  blocked?: boolean;
  /** The workspace it was opened from; elsewhere it is about finding a room. */
  workspace?: "tenant" | "owner" | null;
  variant?: "page" | "panel";
  firstName?: string;
  emptyExtra?: ReactNode;
  footer?: ReactNode;
} = {}) {
  const panel = variant === "panel";
  const forOwner = workspace === "owner";
  const starters = forOwner
    ? OWNER_STARTERS
    : workspace === "tenant"
      ? HOME_STARTERS
      : STARTERS;
  const t = useTranslations("assistant");
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const signedIn = useAuthStore((state) => state.isAuthenticated);
  const [pending, setPending] = useState<PendingRef | null>(() => readPending());
  const [conversationId, setConversationId] = useState<string | null>(
    () => readPending()?.conversation_id ?? null,
  );
  // After "new conversation" the previous id is deleted; stay empty until the
  // next send instead of falling back to an older stored conversation.
  const [freshStart, setFreshStart] = useState(false);
  const [draft, setDraft] = useState(readDraft);
  const [stage, setStage] = useState<AiRequestResponseDataStage | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [optimistic, setOptimistic] = useState<UiMessage[]>([]);
  const [deleting, setDeleting] = useState(false);
  const sendingRef = useRef(false);
  const doneRef = useRef(false);
  const pollRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const conversationsQuery = useAiConversations(
    true,
    CURRENT_CONVERSATION_PARAMS.page,
    CURRENT_CONVERSATION_PARAMS.pageSize,
  );
  // Single session: the current conversation is the caller's most recent one.
  const latestConversationId = conversationsQuery.data?.data?.rows?.[0]?.id ?? null;
  const activeConversationId = conversationId ?? (freshStart ? null : latestConversationId);
  const messagesQuery = useAiConversationMessages(
    activeConversationId,
    !!activeConversationId,
    MESSAGES_PAGE_SIZE,
  );
  const fetchedMessages = (messagesQuery.data?.data?.rows ?? []).map(toUi);
  const messages = [...fetchedMessages, ...optimistic];
  const answered = messages.length > 1 && messages.at(-1)?.role === "ASSISTANT";

  const stopPolling = useCallback(() => {
    pollRef.current?.();
    pollRef.current = null;
  }, []);

  const clearPending = useCallback(() => {
    stopPolling();
    setPending(null);
    setStage(null);
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      // sessionStorage unavailable (private mode) — pending tracking is best-effort.
    }
  }, [stopPolling]);

  const invalidateAll = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: assistantKeys.capabilities() });
    void queryClient.invalidateQueries({
      queryKey: assistantKeys.conversations(CURRENT_CONVERSATION_PARAMS),
    });
    if (activeConversationId) {
      void queryClient.invalidateQueries({
        queryKey: assistantKeys.messages(activeConversationId, {
          page: 1,
          pageSize: MESSAGES_PAGE_SIZE,
        }),
      });
    }
  }, [queryClient, activeConversationId]);

  const applyResult = useCallback(
    (result: AiChatResult) => {
      if (result?.conversation_id) {
        setConversationId(result.conversation_id);
        setFreshStart(false);
      }
      setOptimistic([]);
      invalidateAll();
    },
    [invalidateAll],
  );

  const poll = useCallback(
    (
      requestId: string,
      onTerminal: (
        data: NonNullable<Awaited<ReturnType<typeof fetchAiRequest>>["data"]>,
      ) => void,
      onUnknown: () => void,
    ) => {
      stopPolling();
      let misses = 0;
      let stopped = false;
      let timer: ReturnType<typeof setTimeout>;
      const tick = async () => {
        if (stopped || doneRef.current) return;
        try {
          const response = await fetchAiRequest(requestId);
          misses = 0;
          const data = response?.data;
          if (data?.stage) setStage(data.stage);
          if (data && ["COMPLETED", "FAILED", "CANCELLED"].includes(data.status)) {
            onTerminal(data);
            return;
          }
        } catch (error) {
          if ((error as { status?: number })?.status === 404) {
            misses += 1;
            if (misses >= 3) {
              onUnknown();
              return;
            }
          }
        }
        if (!stopped && !doneRef.current) timer = setTimeout(tick, 1000);
      };
      timer = setTimeout(tick, 1000);
      pollRef.current = () => {
        stopped = true;
        clearTimeout(timer);
      };
    },
    [stopPolling],
  );

  const settleError = useCallback(
    (code: string, text: string) => {
      clearPending();
      sendingRef.current = false;
      setOptimistic((items) => items.filter((item) => !item.id.startsWith("pending-")));
      setDraft((current) => current || text);
      const retryable = [
        "AI_UPSTREAM_UNAVAILABLE",
        "AI_UPSTREAM_TIMEOUT",
        "INTERNAL_SERVER_ERROR",
        "AI_REQUEST_ORPHANED",
      ].includes(code);
      if (code === "CONFLICT") return;
      if (code === "AI_QUOTA_EXCEEDED" || code === "RATE_LIMITED") {
        setNotice({ key: signedIn ? "errors.quota" : "errors.guestQuota" });
        invalidateAll();
      } else if (code === "AI_REQUEST_ID_REUSED") setNotice({ key: "errors.idReused" });
      else if (code === "AI_DISABLED") {
        setNotice({ key: "errors.disabled" });
        invalidateAll();
      } else if (code === "FORBIDDEN") setNotice({ key: "errors.forbidden" });
      else if (code === "NOT_FOUND") {
        // Without freshStart the chat falls back to the cached latest conversation, the one that is gone.
        setConversationId(null);
        setFreshStart(true);
        setOptimistic([]);
        void queryClient.invalidateQueries({
          queryKey: assistantKeys.conversations(CURRENT_CONVERSATION_PARAMS),
        });
        setNotice({ key: "errors.notFound" });
      } else if (code === "CANCELLED") setNotice({ key: "errors.cancelled" });
      else if (retryable) setNotice({ key: "errors.upstream", retryText: text });
      else setNotice({ key: "errors.generic" });
    },
    [clearPending, invalidateAll, queryClient, signedIn],
  );

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || message.length > MAX_MESSAGE_LENGTH || sendingRef.current || pending)
        return;
      sendingRef.current = true;
      doneRef.current = false;
      setNotice(null);
      const clientRequestId = crypto.randomUUID();
      const pendingRef: PendingRef = {
        client_request_id: clientRequestId,
        conversation_id: activeConversationId,
      };
      setPending(pendingRef);
      setStage("RECEIVED");
      try {
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(pendingRef));
      } catch {
        // ignore — pending recovery is best-effort
      }
      setOptimistic((items) => [
        ...items,
        { id: `pending-${clientRequestId}`, role: "USER", content: message },
      ]);
      setDraft("");
      inputRef.current?.focus();
      poll(
        clientRequestId,
        (data) => {
          if (doneRef.current) return;
          doneRef.current = true;
          if (data.conversation_id) {
            setConversationId(data.conversation_id);
            setFreshStart(false);
          }
          if (data.status === "COMPLETED" && data.result) {
            clearPending();
            sendingRef.current = false;
            applyResult(data.result);
          } else {
            settleError(data.error_code ?? data.status, message);
          }
        },
        () => {
          if (doneRef.current) return;
          // Request row not readable yet — keep waiting for the POST.
          stopPolling();
        },
      );
      try {
        const response = await postAssistantMessage({
          client_request_id: clientRequestId,
          conversation_id: activeConversationId,
          message,
        });
        if (doneRef.current) return;
        doneRef.current = true;
        clearPending();
        sendingRef.current = false;
        if (response?.data) applyResult(response.data);
      } catch (error) {
        const code = errorCode(error);
        if (code === "CONFLICT" && !doneRef.current) {
          // Another send with the same client_request_id is in flight — keep
          // polling until the request reaches a terminal state.
          return;
        }
        if (doneRef.current) return;
        doneRef.current = true;
        // The request row already holds the conversation the turn created —
        // adopt it so a retry continues the same conversation (AI-111).
        if (!activeConversationId) {
          try {
            const request = await fetchAiRequest(clientRequestId);
            if (request?.data?.conversation_id) {
              setConversationId(request.data.conversation_id);
              setFreshStart(false);
            }
          } catch {
            // best-effort: the retry just opens a fresh conversation
          }
        }
        settleError(code, message);
      }
    },
    [applyResult, clearPending, activeConversationId, pending, poll, settleError, stopPolling],
  );

  const cancelPending = useCallback(async () => {
    if (!pending) return;
    try {
      await cancelAssistantRequest(pending.client_request_id);
    } catch {
      // Even if the cancel call fails the request keeps polling to a terminal state.
    }
  }, [pending]);

  // Signing in moves this chat to the account (BE aiGuestClaimService); the unsent question comes back too.
  const leaveToSignIn = (page: "/login" | "/register") => {
    try {
      sessionStorage.setItem(DRAFT_KEY, draft);
    } catch {
      // best-effort: they just type the question again
    }
    const returnTo = `${pathname}${window.location.search}`;
    router.push(`${page}?returnTo=${encodeURIComponent(returnTo)}`);
  };

  useEffect(() => {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Recover an interrupted send after a mid-request refresh.
  useEffect(() => {
    const recovered = pending;
    if (!recovered?.client_request_id) return;
    doneRef.current = false;
    poll(
      recovered.client_request_id,
      (data) => {
        if (doneRef.current) return;
        doneRef.current = true;
        if (data.conversation_id) {
          setConversationId(data.conversation_id);
          setFreshStart(false);
        }
        if (data.status === "COMPLETED") {
          clearPending();
          invalidateAll();
        } else {
          clearPending();
          setNotice({ key: "errors.upstream" });
        }
      },
      () => {
        if (doneRef.current) return;
        doneRef.current = true;
        clearPending();
        setNotice({ key: "errors.unknown" });
      },
    );
    return () => stopPolling();
    // Run once on mount — recovers a send interrupted by a refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const log = scrollRef.current;
    if (!log) return;
    // An answer with cards can be taller than the panel: start reading at the question, not at the last card.
    // A notice sits under the last answer, so it wins over that.
    const question =
      answered && !notice ? (log.children[messages.length - 2] as HTMLElement) : null;
    log.scrollTo({
      top: question ? question.offsetTop - log.offsetTop - 12 : log.scrollHeight,
    });
  }, [messages.length, answered, stage, notice]);

  // The textarea is disabled while a request runs, so focus can only return once it settles.
  useEffect(() => {
    if (!pending) inputRef.current?.focus();
  }, [pending]);

  const startNewConversation = useCallback(async () => {
    if (!activeConversationId) {
      setConversationId(null);
      setFreshStart(true);
      setOptimistic([]);
      setNotice(null);
      return;
    }
    setDeleting(true);
    try {
      await deleteAssistantConversation(activeConversationId).catch(
        (error: { status?: number }) => {
          // 401/404: the guest cookie expired or the conversation is already gone, so there is nothing left to delete.
          if (error?.status !== 401 && error?.status !== 404) throw error;
        },
      );
      setConversationId(null);
      setFreshStart(true);
      setOptimistic([]);
      setNotice(null);
      void queryClient.invalidateQueries({
        queryKey: assistantKeys.conversations(CURRENT_CONVERSATION_PARAMS),
      });
    } catch (error) {
      setNotice({
        key: errorCode(error) === "FORBIDDEN" ? "errors.forbidden" : "errors.generic",
      });
    } finally {
      setDeleting(false);
    }
  }, [activeConversationId, queryClient]);

  const canSend =
    !blocked && !pending && draft.trim().length > 0 && draft.length <= MAX_MESSAGE_LENGTH;

  return (
    <div className="flex min-w-0 flex-1 flex-col" style={{ minHeight: 0 }}>
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label={t("messagesAria")}
        className={
          panel
            ? "flex-1 space-y-4 overflow-y-auto bg-[#fffefa] px-4 py-4"
            : "flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
        }
      >
        {messages.length === 0 && !pending && panel && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-[#ece6dc] bg-white p-3.5">
              <Image
                src="/assistant/Rumi/rumi.webp"
                alt=""
                width={60}
                height={60}
                className="size-14 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-900">
                  {firstName ? t("welcome.named", { name: firstName }) : t("welcome.guest")}
                </p>
                <p
                  className={cn(
                    "mt-0.5 leading-snug text-slate-600",
                    forOwner ? "text-[15px]" : "text-[13px]",
                  )}
                >
                  {t(forOwner ? "greetingOwner" : "greeting")}
                </p>
              </div>
            </div>
            <p className="px-1 pt-1 text-xs font-medium text-slate-400">{t("welcome.try")}</p>
            {/* Soft prompts, one per line, fading in top to bottom: hints, not boxes (PO 2026-12-20). */}
            <ul className="-mx-1 -mt-1">
              {starters.map(({ key, Icon }, index) => (
                <li
                  key={key}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 fill-mode-both"
                  style={{
                    animationDelay: `${150 + index * 120}ms`,
                    animationDuration: "450ms",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(t(key));
                      inputRef.current?.focus();
                    }}
                    className={cn(
                      "group flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition hover:bg-[#f7f3ec] hover:text-slate-800 focus-visible:bg-[#f7f3ec] focus-visible:text-slate-800 focus-visible:outline-none",
                      forOwner
                        ? "min-h-11 text-base text-slate-700"
                        : "text-sm text-slate-400",
                    )}
                  >
                    <Icon
                      className="size-4 shrink-0 text-slate-300 transition group-hover:text-[#b85e15] group-focus-visible:text-[#b85e15]"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">{t(key)}</span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-[#123b70] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden
                    />
                  </button>
                </li>
              ))}
            </ul>
            {emptyExtra}
          </div>
        )}
        {messages.length === 0 && !pending && !panel && (
          <div className="space-y-4">
            <MessageItem
              message={{ id: "greeting", role: "ASSISTANT", content: t("greeting") }}
            />
            <div className="flex flex-wrap gap-2 pl-1">
              {starters.map(({ key }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setDraft(t(key));
                    inputRef.current?.focus();
                  }}
                  className="min-h-11 rounded-full border border-[#e8e2d8] bg-[#fffefa] px-4 text-sm text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <MessageItem
            key={message.id}
            message={message}
            large={forOwner}
            onAsk={
              index === messages.length - 1 && !pending && !blocked
                ? (text) => void send(text)
                : undefined
            }
          />
        ))}
        {pending && (
          <div className="flex items-center gap-3 text-sm text-slate-500" aria-live="polite">
            <span
              className="size-2 animate-pulse rounded-full bg-[#b85e15]"
              aria-hidden="true"
            />
            <span>{t(STAGE_KEYS[stage ?? "THINKING"])}</span>
            <button
              type="button"
              onClick={() => void cancelPending()}
              className="min-h-11 rounded-full border border-slate-300 px-4 text-xs font-semibold text-slate-600 transition hover:border-[#9b3f31] hover:text-[#9b3f31]"
            >
              {t("cancel")}
            </button>
          </div>
        )}
        {blocked && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <span>{t("errors.notEnabled")}</span>
          </div>
        )}
        {notice && !blocked && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <span>{t(notice.key)}</span>
            {notice.retryText && (
              <button
                type="button"
                onClick={() => void send(notice.retryText!)}
                className="min-h-9 rounded-full bg-[#123b70] px-4 text-xs font-semibold text-white transition hover:bg-[#0e2f59]"
              >
                {t("errors.retry")}
              </button>
            )}
            {notice.key === "errors.guestQuota" && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => leaveToSignIn("/login")}
                  className="min-h-11 rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  {t("errors.guestLogin")}
                </button>
                <button
                  type="button"
                  onClick={() => leaveToSignIn("/register")}
                  className="min-h-11 rounded-full px-4 text-sm font-semibold text-[#123b70] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  {t("errors.guestRegister")}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className={panel ? "hidden" : "flex shrink-0 justify-end px-3 pb-2 sm:px-4"}>
        <button
          type="button"
          aria-label={t("newConversation")}
          title={t("newConversation")}
          onClick={() => void startNewConversation()}
          disabled={deleting || !!pending}
          className="inline-flex h-11 w-12 items-center justify-center rounded-xl text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <MessageSquarePlus className="size-5" aria-hidden="true" />
        </button>
      </div>

      {panel ? (
        <div className="shrink-0 border-t border-[#ece6dc] bg-[#fffefa] px-3 pt-2.5 pb-2">
          <div className="flex items-end gap-1 rounded-3xl border border-[#dfd8cc] bg-white py-1 pr-1 pl-1.5 transition focus-within:border-[#123b70]">
            <button
              type="button"
              aria-label={t("newConversation")}
              title={t("newConversation")}
              onClick={() => void startNewConversation()}
              disabled={deleting || !!pending}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#123b70] transition hover:bg-[#edf3fb] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
            </button>
            <textarea
              ref={inputRef}
              value={draft}
              aria-label={t("inputAria")}
              placeholder={t(forOwner ? "inputPlaceholderOwner" : "inputPlaceholder")}
              rows={1}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={!!pending || blocked}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              className="max-h-28 min-h-9 min-w-0 flex-1 resize-none bg-transparent py-2 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
            />
            <button
              type="button"
              onClick={() => void send(draft)}
              disabled={!canSend}
              aria-label={t("send")}
              title={t("send")}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#123b70] text-white transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendHorizonal className="size-4" aria-hidden="true" />
            </button>
          </div>
          {footer}
        </div>
      ) : (
        <div className="sticky bottom-0 shrink-0 border-t border-[#e8e2d8] bg-[#fffefa] p-3 sm:p-4">
          <div className="flex items-stretch gap-2">
            <textarea
              ref={inputRef}
              value={draft}
              aria-label={t("inputAria")}
              placeholder={t(forOwner ? "inputPlaceholderOwner" : "inputPlaceholder")}
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={!!pending || blocked}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              className="min-w-0 flex-1 resize-none rounded-xl border border-[#e8e2d8] bg-white px-3.5 py-2.5 text-sm leading-5 text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-[#123b70] disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            <button
              type="button"
              onClick={() => void send(draft)}
              disabled={!canSend}
              aria-label={t("send")}
              title={t("send")}
              className="inline-flex w-12 shrink-0 items-center justify-center rounded-xl bg-[#123b70] text-white transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendHorizonal className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
