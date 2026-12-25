import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { mainInstance } from "@/api/mutator/custom-instance";

/** Messaging (MESSAGING 2026-12-19): conversations, messages, support, reports, quick replies. */

export type ConversationKind = "INQUIRY" | "TENANT_DIRECT" | "PROPERTY_GROUP" | "SUPPORT";
export type ConversationStatus = "OPEN" | "CLOSED" | "NEW" | "IN_PROGRESS" | "RESOLVED";
export type SupportCategory =
  | "BUG"
  | "LISTING_REPORT"
  | "MESSAGE_REPORT"
  | "IOT_DEVICE"
  | "BILLING"
  | "ACCOUNT"
  | "OTHER";
export type ReportReason = "SCAM" | "HARASSMENT" | "SPAM" | "FAKE_LISTING" | "OTHER";
export type Viewer = "subject" | "owner" | "staff" | "tenant" | "admin" | "report_reviewer";

export interface InboxItem {
  id: string;
  kind: ConversationKind;
  status: ConversationStatus;
  title: string;
  subtitle: string | null;
  property_id: string | null;
  last_message_at: string | null;
  last_message_preview: string | null;
  unread_count: number;
  pinned: boolean;
  support_category: SupportCategory | null;
  assigned_admin_id: string | null;
  never_opened: boolean;
}

export interface ConversationDetail extends InboxItem {
  viewer: Viewer;
  can_send: boolean;
  can_moderate: boolean;
  members_display: { label: string }[];
  bank_accounts_hint: boolean;
  posting_mode: "ALL" | "STAFF_ONLY";
  handler: "HUMAN" | "ASSISTANT";
  closed_reason: string | null;
  related_listing_id: string | null;
  read_until: string | null;
  muted_until: string | null;
}

export interface MessageCard {
  type: "LISTING" | "ROOM" | "RENTAL_REQUEST" | "REPORT" | "PAGE" | string;
  ref_id: string | null;
  snapshot: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_user_id: string | null;
  sender_kind: "USER" | "SYSTEM" | "ASSISTANT";
  sender_label: string | null;
  body: string | null;
  card: MessageCard | null;
  flags: { bank_warning?: { numbers: string[] } } & Record<string, unknown>;
  files: { id: string; mime_type: string; name: string; size_bytes: number }[];
  client_message_id: string | null;
  pinned_at: string | null;
  deleted: boolean;
  deleted_by_role: "owner" | "staff" | "admin" | null;
  mine: boolean;
  created_at: string;
  /** Client-only: optimistic message not yet confirmed by the server. */
  pending?: boolean;
}

export interface InboxQuery {
  kind?: ConversationKind;
  status?: ConversationStatus;
  support_category?: SupportCategory;
  property_id?: string;
  assigned?: "me" | "none";
  include_closed?: boolean;
  /** personal = your own matters (/account/messages, tenant workspace); business = what you handle (owner/staff/admin). */
  scope?: InboxScope;
}

export type InboxScope = "personal" | "business";

export interface UnreadCounts {
  total: number;
  personal: number;
  business: number;
  support_queue?: number;
}

export interface QuickReply {
  id: string;
  owner_user_id: string | null;
  title: string;
  body: string;
  sort_order: number;
}

export interface SupportHours {
  timezone: string;
  days: number[];
  open: string;
  close: string;
  expected_reply_minutes: number;
}

export interface ConversationReport {
  id: string;
  conversation_id: string;
  conversation_kind: ConversationKind;
  message_id: string | null;
  reporter_id: string | null;
  reason: ReportReason;
  note: string | null;
  reported_at: string;
  status: "OPEN" | "RESOLVED";
  resolved_at: string | null;
  support_conversation_id: string | null;
}

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

const base = "/api/v1/conversations";

export const messagingKeys = {
  all: ["messaging"] as const,
  inbox: (q: InboxQuery) => ["messaging", "inbox", q] as const,
  inboxAll: ["messaging", "inbox"] as const,
  unread: ["messaging", "unread"] as const,
  conversation: (id: string) => ["messaging", "conv", id] as const,
  messages: (id: string) => ["messaging", "messages", id] as const,
  quickReplies: ["messaging", "quick-replies"] as const,
  supportSettings: ["messaging", "support-settings"] as const,
  reports: (status?: string) => ["messaging", "reports", status ?? "all"] as const,
  report: (id: string) => ["messaging", "report", id] as const,
};

/** Polling interval used only while the realtime channel is down. */
export const FALLBACK_POLL_MS = 15_000;

// ---------------------------------------------------------------- requests

export const messagingApi = {
  inbox: (q: InboxQuery, cursor?: string) =>
    mainInstance<Envelope<{ items: InboxItem[]; next_cursor: string | null }>>({
      url: base,
      method: "GET",
      params: { ...q, include_closed: q.include_closed ? "true" : undefined, cursor },
    }),
  unread: () =>
    mainInstance<Envelope<UnreadCounts>>({
      url: `${base}/unread-count`,
      method: "GET",
    }),
  conversation: (id: string) =>
    mainInstance<Envelope<ConversationDetail>>({ url: `${base}/${id}`, method: "GET" }),
  messages: (id: string, before?: string) =>
    mainInstance<Envelope<{ items: ChatMessage[]; has_more: boolean }>>({
      url: `${base}/${id}/messages`,
      method: "GET",
      params: { before, limit: 30 },
    }),
  send: (
    id: string,
    data: { client_message_id: string; body?: string; file_ids?: string[] },
  ) =>
    mainInstance<Envelope<ChatMessage>>({
      url: `${base}/${id}/messages`,
      method: "POST",
      data,
    }),
  markRead: (id: string, messageId: string) =>
    mainInstance<Envelope<{ last_read_message_id: string }>>({
      url: `${base}/${id}/read`,
      method: "POST",
      data: { message_id: messageId },
    }),
  startInquiry: (listingId: string) =>
    mainInstance<Envelope<{ conversation_id: string; created: boolean }>>({
      url: `${base}/inquiry`,
      method: "POST",
      data: { listing_id: listingId },
    }),
  startSupport: (data: {
    category: SupportCategory;
    body: string;
    related_listing_id?: string;
    page_url?: string;
    target_user_id?: string;
  }) =>
    mainInstance<Envelope<{ conversation_id: string }>>({
      url: `${base}/support`,
      method: "POST",
      data,
    }),
  report: (id: string, data: { message_id?: string; reason: ReportReason; note?: string }) =>
    mainInstance<
      Envelope<{ report_id: string; support_conversation_id: string; created: boolean }>
    >({
      url: `${base}/${id}/report`,
      method: "POST",
      data,
    }),
  transition: (
    id: string,
    data: {
      action: "ASSIGN_SELF" | "ASSIGN" | "START" | "RESOLVE" | "REOPEN" | "SET_POSTING_MODE";
      admin_id?: string;
      mode?: "ALL" | "STAFF_ONLY";
    },
  ) =>
    mainInstance<Envelope<ConversationDetail>>({
      url: `${base}/${id}/transition`,
      method: "POST",
      data,
    }),
  pin: (id: string, messageId: string, pinned: boolean) =>
    mainInstance<Envelope<ChatMessage>>({
      url: `${base}/${id}/messages/${messageId}/pin`,
      method: "POST",
      data: { pinned },
    }),
  deleteMessage: (id: string, messageId: string) =>
    mainInstance<Envelope<ChatMessage>>({
      url: `${base}/${id}/messages/${messageId}`,
      method: "DELETE",
    }),
  quickReplies: () =>
    mainInstance<Envelope<{ items: QuickReply[]; can_edit: boolean }>>({
      url: "/api/v1/quick-replies",
      method: "GET",
    }),
  createQuickReply: (data: { title: string; body: string; sort_order?: number }) =>
    mainInstance<Envelope<QuickReply>>({ url: "/api/v1/quick-replies", method: "POST", data }),
  updateQuickReply: (
    id: string,
    data: Partial<{ title: string; body: string; sort_order: number }>,
  ) =>
    mainInstance<Envelope<QuickReply>>({
      url: `/api/v1/quick-replies/${id}`,
      method: "PUT",
      data,
    }),
  /** Adds the suggested replies missing from the owner's own set, or from the admins' shared one. */
  addQuickReplyStarters: () =>
    mainInstance<Envelope<{ added: number }>>({
      url: "/api/v1/quick-replies/starters",
      method: "POST",
    }),
  deleteQuickReply: (id: string) =>
    mainInstance<Envelope<{ id: string }>>({
      url: `/api/v1/quick-replies/${id}`,
      method: "DELETE",
    }),
  supportSettings: () =>
    mainInstance<
      Envelope<{ value: SupportHours; is_default: boolean; updated_at: string | null }>
    >({
      url: "/api/v1/support-settings",
      method: "GET",
    }),
  updateSupportSettings: (data: SupportHours & { expected_updated_at: string | null }) =>
    mainInstance<
      Envelope<{ value: SupportHours; is_default: boolean; updated_at: string | null }>
    >({
      url: "/api/v1/support-settings",
      method: "PUT",
      data,
    }),
  reports: (status?: "OPEN" | "RESOLVED") =>
    mainInstance<Envelope<{ items: ConversationReport[] }>>({
      url: "/api/v1/conversation-reports",
      method: "GET",
      params: { status },
    }),
  reportReview: (id: string, before?: string) =>
    mainInstance<
      Envelope<{
        report: ConversationReport;
        conversation: ConversationDetail;
        messages: ChatMessage[];
        has_more: boolean;
      }>
    >({
      url: `/api/v1/conversation-reports/${id}`,
      method: "GET",
      params: before ? { before } : undefined,
    }),
  resolveReport: (id: string) =>
    mainInstance<Envelope<ConversationReport>>({
      url: `/api/v1/conversation-reports/${id}/resolve`,
      method: "POST",
    }),
};

// ---------------------------------------------------------------- hooks

/**
 * Polling only while the realtime channel is down (set by RealtimeProvider). A small external
 * store, so every hook re-renders with the new interval the moment the socket drops: TanStack
 * only re-reads `refetchInterval` on a render or a query update, never on its own.
 */
let fallbackPolling = true;
const pollListeners = new Set<() => void>();
export function setMessagingFallbackPolling(on: boolean) {
  if (fallbackPolling === on) return;
  fallbackPolling = on;
  pollListeners.forEach((notify) => notify());
}
function usePollWhileOffline(): number | false {
  const on = useSyncExternalStore(
    (notify) => {
      pollListeners.add(notify);
      return () => pollListeners.delete(notify);
    },
    () => fallbackPolling,
    () => false,
  );
  return on ? FALLBACK_POLL_MS : false;
}

export function useInbox(q: InboxQuery, enabled = true) {
  const poll = usePollWhileOffline();
  return useInfiniteQuery({
    queryKey: messagingKeys.inbox(q),
    queryFn: ({ pageParam }) => messagingApi.inbox(q, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.data?.next_cursor ?? undefined,
    enabled,
    refetchInterval: poll,
  });
}

export function useUnreadCount(enabled = true) {
  const poll = usePollWhileOffline();
  return useQuery({
    queryKey: messagingKeys.unread,
    queryFn: messagingApi.unread,
    select: (res): UnreadCounts => res.data ?? { total: 0, personal: 0, business: 0 },
    enabled,
    refetchInterval: poll,
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: messagingKeys.conversation(id ?? ""),
    queryFn: () => messagingApi.conversation(id!),
    select: (res) => res.data ?? null,
    enabled: !!id,
  });
}

type MessagesPage = Envelope<{ items: ChatMessage[]; has_more: boolean }>;

export function useMessages(id: string | null) {
  const poll = usePollWhileOffline();
  return useInfiniteQuery({
    queryKey: messagingKeys.messages(id ?? ""),
    queryFn: ({ pageParam }) => messagingApi.messages(id!, pageParam),
    initialPageParam: undefined as string | undefined,
    // Each page is oldest-first; the next (older) page starts before the first item of the last fetched page.
    getNextPageParam: (last) =>
      last.data?.has_more ? (last.data.items[0]?.id ?? undefined) : undefined,
    enabled: !!id,
    refetchInterval: poll,
  });
}

/** Flattens infinite pages (newest page first) into one oldest-first list. */
export function flattenMessages(data: InfiniteData<MessagesPage> | undefined): ChatMessage[] {
  if (!data) return [];
  return [...data.pages].reverse().flatMap((page) => page.data?.items ?? []);
}

export function useSendMessage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { client_message_id: string; body?: string; file_ids?: string[] }) =>
      messagingApi.send(id, input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: messagingKeys.messages(id) });
      const optimistic: ChatMessage = {
        id: `pending-${input.client_message_id}`,
        conversation_id: id,
        sender_user_id: null,
        sender_kind: "USER",
        sender_label: null,
        body: input.body ?? null,
        card: null,
        flags: {},
        files: [],
        client_message_id: input.client_message_id,
        pinned_at: null,
        deleted: false,
        deleted_by_role: null,
        mine: true,
        created_at: new Date().toISOString(),
        pending: true,
      };
      qc.setQueryData<InfiniteData<MessagesPage>>(messagingKeys.messages(id), (old) => {
        if (!old?.pages.length) return old;
        const [first, ...rest] = old.pages;
        const items = [...(first!.data?.items ?? []), optimistic];
        return {
          ...old,
          pages: [
            { ...first!, data: { has_more: first!.data?.has_more ?? false, items } },
            ...rest,
          ],
        };
      });
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: messagingKeys.messages(id) });
      void qc.invalidateQueries({ queryKey: messagingKeys.inboxAll });
    },
  });
}

export function useMarkRead(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => messagingApi.markRead(id, messageId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: messagingKeys.unread });
      void qc.invalidateQueries({ queryKey: messagingKeys.inboxAll });
    },
  });
}

function useInvalidatingMutation<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => void qc.invalidateQueries({ queryKey: messagingKeys.all }),
  });
}

export const useStartInquiry = () => useInvalidatingMutation(messagingApi.startInquiry);
export const useStartSupport = () => useInvalidatingMutation(messagingApi.startSupport);
export const useReport = () =>
  useInvalidatingMutation((a: { id: string } & Parameters<typeof messagingApi.report>[1]) => {
    const { id, ...data } = a;
    return messagingApi.report(id, data);
  });
export const useTransition = () =>
  useInvalidatingMutation(
    (a: { id: string } & Parameters<typeof messagingApi.transition>[1]) => {
      const { id, ...data } = a;
      return messagingApi.transition(id, data);
    },
  );
export const usePinMessage = () =>
  useInvalidatingMutation((a: { id: string; messageId: string; pinned: boolean }) =>
    messagingApi.pin(a.id, a.messageId, a.pinned),
  );
export const useDeleteMessage = () =>
  useInvalidatingMutation((a: { id: string; messageId: string }) =>
    messagingApi.deleteMessage(a.id, a.messageId),
  );

export function useQuickReplies(enabled = true) {
  return useQuery({
    queryKey: messagingKeys.quickReplies,
    queryFn: messagingApi.quickReplies,
    select: (res) => res.data ?? { items: [], can_edit: false },
    enabled,
  });
}

export function useAddQuickReplyStarters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: messagingApi.addQuickReplyStarters,
    onSuccess: () => qc.invalidateQueries({ queryKey: messagingKeys.quickReplies }),
  });
}

export function useSupportSettings(enabled = true) {
  return useQuery({
    queryKey: messagingKeys.supportSettings,
    queryFn: messagingApi.supportSettings,
    select: (res) => res.data ?? null,
    enabled,
  });
}

/** Reads `errors[0].code` / `details` from an axios error of the API envelope. */
export function apiErrorOf(error: unknown): {
  code?: string;
  details?: Record<string, unknown>;
} {
  const errors = (
    error as {
      response?: {
        data?: { errors?: { code?: string; details?: Record<string, unknown> }[] };
      };
    }
  )?.response?.data?.errors;
  return errors?.[0] ?? {};
}
