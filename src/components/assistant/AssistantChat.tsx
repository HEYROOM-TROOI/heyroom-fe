"use client";

import { List, SendHorizonal } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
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
import { DataNotice } from "./DataNotice";
import { ConversationList } from "./ConversationList";
import { MessageItem, type UiMessage, type RefusalCode } from "./MessageItem";

const PENDING_KEY = "heyroom.assistant.pending";
const MAX_MESSAGE_LENGTH = 2000;
const CONVERSATIONS_PARAMS = { page: 1, pageSize: 20 };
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

function toUi(message: AiHistoryMessage): UiMessage {
  return {
    id: message.id,
    role: message.role as UiMessage["role"],
    content: message.content,
    toolResults: message.tool_results ?? [],
    refusal: (message.refusal?.code ?? null) as RefusalCode | null,
  };
}

export function AssistantChat({
  noticeAcked,
  onAckNotice,
  compact = false,
}: {
  noticeAcked: boolean;
  onAckNotice: () => void;
  compact?: boolean;
}) {
  const t = useTranslations("assistant");
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<PendingRef | null>(() => readPending());
  const [conversationId, setConversationId] = useState<string | null>(
    () => readPending()?.conversation_id ?? null,
  );
  const [draft, setDraft] = useState("");
  const [stage, setStage] = useState<AiRequestResponseDataStage | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [optimistic, setOptimistic] = useState<UiMessage[]>([]);
  const [listOpen, setListOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const sendingRef = useRef(false);
  const doneRef = useRef(false);
  const pollRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const conversationsQuery = useAiConversations(
    true,
    CONVERSATIONS_PARAMS.page,
    CONVERSATIONS_PARAMS.pageSize,
  );
  const messagesQuery = useAiConversationMessages(
    conversationId,
    !!conversationId,
    MESSAGES_PAGE_SIZE,
  );
  const conversations = conversationsQuery.data?.data?.rows ?? [];
  const fetchedMessages = (messagesQuery.data?.data?.rows ?? []).map(toUi);
  const messages = [...fetchedMessages, ...optimistic];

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
      queryKey: assistantKeys.conversations(CONVERSATIONS_PARAMS),
    });
    if (conversationId) {
      void queryClient.invalidateQueries({
        queryKey: assistantKeys.messages(conversationId, {
          page: 1,
          pageSize: MESSAGES_PAGE_SIZE,
        }),
      });
    }
  }, [queryClient, conversationId]);

  const applyResult = useCallback(
    (result: AiChatResult) => {
      if (result?.conversation_id) setConversationId(result.conversation_id);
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
      if (code === "AI_QUOTA_EXCEEDED" || code === "RATE_LIMITED")
        setNotice({ key: "errors.quota" });
      else if (code === "AI_REQUEST_ID_REUSED") setNotice({ key: "errors.idReused" });
      else if (code === "AI_DISABLED") {
        setNotice({ key: "errors.disabled" });
        invalidateAll();
      } else if (code === "FORBIDDEN") setNotice({ key: "errors.forbidden" });
      else if (code === "NOT_FOUND") {
        setConversationId(null);
        setOptimistic([]);
        setNotice({ key: "errors.notFound" });
      } else if (code === "CANCELLED") setNotice({ key: "errors.cancelled" });
      else if (retryable) setNotice({ key: "errors.upstream", retryText: text });
      else setNotice({ key: "errors.generic" });
    },
    [clearPending, invalidateAll],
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
        conversation_id: conversationId,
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
          if (data.conversation_id) setConversationId(data.conversation_id);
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
          conversation_id: conversationId,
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
        if (!conversationId) {
          try {
            const request = await fetchAiRequest(clientRequestId);
            if (request?.data?.conversation_id)
              setConversationId(request.data.conversation_id);
          } catch {
            // best-effort: the retry just opens a fresh conversation
          }
        }
        settleError(code, message);
      }
    },
    [applyResult, clearPending, conversationId, pending, poll, settleError, stopPolling],
  );

  const cancelPending = useCallback(async () => {
    if (!pending) return;
    try {
      await cancelAssistantRequest(pending.client_request_id);
    } catch {
      // Even if the cancel call fails the request keeps polling to a terminal state.
    }
  }, [pending]);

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
        if (data.conversation_id) setConversationId(data.conversation_id);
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
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, stage]);

  // The textarea is disabled while a request runs, so focus can only return once it settles.
  useEffect(() => {
    if (!pending && noticeAcked) inputRef.current?.focus();
  }, [pending, noticeAcked]);

  const selectConversation = useCallback((id: string | null) => {
    setConversationId(id);
    setOptimistic([]);
    setNotice(null);
    setListOpen(false);
  }, []);

  const removeConversation = useCallback(
    async (id: string) => {
      setDeleting(true);
      try {
        await deleteAssistantConversation(id);
        if (id === conversationId) selectConversation(null);
        void queryClient.invalidateQueries({
          queryKey: assistantKeys.conversations(CONVERSATIONS_PARAMS),
        });
      } catch (error) {
        setNotice({
          key: errorCode(error) === "FORBIDDEN" ? "errors.forbidden" : "errors.generic",
        });
      } finally {
        setDeleting(false);
      }
    },
    [conversationId, queryClient, selectConversation],
  );

  const charCount = draft.length;
  const canSend =
    noticeAcked && !pending && draft.trim().length > 0 && charCount <= MAX_MESSAGE_LENGTH;
  const listPanel = (
    <ConversationList
      conversations={conversations}
      activeId={conversationId}
      deleting={deleting}
      onSelect={selectConversation}
      onNew={() => selectConversation(null)}
      onDelete={removeConversation}
    />
  );

  return (
    <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
      <aside
        className={
          compact
            ? "hidden"
            : "hidden w-72 shrink-0 border-r border-[#e8e2d8] bg-[#fffefa] md:block"
        }
      >
        {listPanel}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className={`border-b border-[#e8e2d8] bg-[#fffefa] ${compact ? "" : "md:hidden"}`}
        >
          <button
            type="button"
            onClick={() => setListOpen((open) => !open)}
            aria-expanded={listOpen}
            aria-label={t("toggleList")}
            className="flex min-h-11 w-full items-center gap-2 px-4 text-sm font-semibold text-slate-700"
          >
            <List className="size-4" aria-hidden="true" /> {t("conversations")}
          </button>
          {listOpen && (
            <div className="max-h-64 overflow-y-auto border-t border-[#f2ede4]">
              {listPanel}
            </div>
          )}
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label={t("messagesAria")}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {!noticeAcked && <DataNotice onAcknowledge={onAckNotice} />}
          {messages.length === 0 && !pending && (
            <div className="mx-auto max-w-md pt-6 text-center">
              <p className="text-base font-medium text-slate-800">{t("greeting")}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      setDraft(t(`suggestion${index}`));
                      inputRef.current?.focus();
                    }}
                    className="min-h-11 rounded-full border border-[#e8e2d8] bg-[#fffefa] px-4 text-sm text-slate-700 transition hover:border-[#123b70] hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                  >
                    {t(`suggestion${index}`)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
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
          {notice && (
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
            </div>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-[#e8e2d8] bg-[#fffefa] p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={draft}
              aria-label={t("inputAria")}
              placeholder={t("inputPlaceholder")}
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={!noticeAcked || !!pending}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              className="min-h-12 flex-1 resize-none rounded-xl border border-[#e8e2d8] bg-white px-3.5 py-3 text-sm leading-6 text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-[#123b70] disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            <button
              type="button"
              onClick={() => void send(draft)}
              disabled={!canSend}
              aria-label={t("send")}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0e2f59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendHorizonal className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("send")}</span>
            </button>
          </div>
          <p className="mt-1.5 text-right text-[11px] text-slate-400">
            {t("charCount", { count: charCount })}
          </p>
        </div>
      </div>
    </div>
  );
}
