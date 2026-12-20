/**
 * Where you read your own matters (asking about a room, your rental, HeyRoom support): the personal inbox,
 * reachable with or without a workspace (INBOX_PLACEMENT 2026-12-20). Handled conversations live in the dashboard.
 */
export const PERSONAL_INBOX = "/account/messages";

export function messagesHref(conversationId?: string): string {
  return conversationId ? `${PERSONAL_INBOX}?c=${conversationId}` : PERSONAL_INBOX;
}
