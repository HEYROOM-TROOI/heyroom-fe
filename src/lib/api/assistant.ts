import { useQuery } from "@tanstack/react-query";
import {
  getAiChatRequest,
  getAiCapabilities,
  getGetAiCapabilitiesQueryKey,
  getListAiConversationMessagesQueryKey,
  getListAiConversationsQueryKey,
  listAiConversationMessages,
  listAiConversations,
} from "@/api/endpoints/ai";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { AiChatResultResponse } from "@/api/models/aiChatResultResponse";
import type { AiDeleteConversationResponse } from "@/api/models/aiDeleteConversationResponse";
import type { AiRequestResponse } from "@/api/models/aiRequestResponse";

/**
 * AI assistant endpoints. Reads use the generated functions; writes go through
 * `aiWrite`, which fetches a CSRF token from GET /api/v1/auth/csrf (the
 * csrf_token cookie is not reliably readable cross-site) and retries the write
 * once with a fresh token on 403.
 */

export const assistantKeys = {
  all: ["ai"] as const,
  capabilities: () => getGetAiCapabilitiesQueryKey(),
  conversations: (params?: { page: number; pageSize: number }) =>
    getListAiConversationsQueryKey(params),
  messages: (id: string, params?: { page: number; pageSize: number }) =>
    getListAiConversationMessagesQueryKey(id, params),
};

async function aiCsrfToken(): Promise<string | undefined> {
  const response = await mainInstance<{ data?: { csrf_token?: string | null } | null }>({
    url: "/api/v1/auth/csrf",
    method: "GET",
  });
  return response?.data?.csrf_token ?? undefined;
}

async function aiWrite<T>(call: (token: string | undefined) => Promise<T>): Promise<T> {
  try {
    return await call(await aiCsrfToken());
  } catch (error) {
    if ((error as { status?: number })?.status !== 403) throw error;
    return call(await aiCsrfToken());
  }
}

export interface AssistantMessageInput {
  client_request_id: string;
  conversation_id: string | null;
  message: string;
}

export function postAssistantMessage(input: AssistantMessageInput) {
  return aiWrite((token) =>
    mainInstance<AiChatResultResponse>({
      url: "/api/v1/ai/chat/messages",
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": token ?? "" },
      data: {
        client_request_id: input.client_request_id,
        conversation_id: input.conversation_id,
        message: input.message,
      },
      timeout: 65_000,
    }),
  );
}

export function cancelAssistantRequest(requestId: string) {
  return aiWrite((token) =>
    mainInstance<AiRequestResponse>({
      url: `/api/v1/ai/chat/requests/${encodeURIComponent(requestId)}/cancel`,
      method: "POST",
      headers: { "X-CSRF-Token": token ?? "" },
    }),
  );
}

export function deleteAssistantConversation(conversationId: string) {
  return aiWrite((token) =>
    mainInstance<AiDeleteConversationResponse>({
      url: `/api/v1/ai/conversations/${encodeURIComponent(conversationId)}`,
      method: "DELETE",
      headers: { "X-CSRF-Token": token ?? "" },
    }),
  );
}

export const fetchAiRequest = getAiChatRequest;

// scope separates the anonymous capabilities response from the signed-in one —
// they must not share a cache entry (anonymous answers carry no tools/quota).
export function useAiCapabilities(enabled: boolean, scope = "") {
  return useQuery({
    queryKey: [...assistantKeys.capabilities(), scope],
    queryFn: ({ signal }) => getAiCapabilities(signal),
    enabled,
    staleTime: 30_000,
  });
}

export function useAiConversations(enabled: boolean, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: assistantKeys.conversations({ page, pageSize }),
    queryFn: ({ signal }) => listAiConversations({ page, pageSize }, signal),
    enabled,
  });
}

export function useAiConversationMessages(
  conversationId: string | null,
  enabled: boolean,
  pageSize = 50,
) {
  return useQuery({
    queryKey: assistantKeys.messages(conversationId ?? "", { page: 1, pageSize }),
    queryFn: ({ signal }) =>
      listAiConversationMessages(conversationId!, { page: 1, pageSize }, signal),
    enabled: enabled && !!conversationId,
  });
}
