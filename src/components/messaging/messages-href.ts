import { workspaceHref } from "@/lib/auth/workspace-routes";
import type { User } from "@/lib/types";

/** Where a user reads a conversation: their dashboard workspace, or /account/messages without one. */
export function messagesHref(user: User | null | undefined, conversationId?: string): string {
  const query = conversationId ? `?c=${conversationId}` : "";
  const role = user?.primaryRole ?? user?.role;
  const hasDashboard = !!role && (user?.dashboardCapabilities?.includes(role) ?? false);
  return hasDashboard
    ? `${workspaceHref(role, "/messages")}${query}`
    : `/account/messages${query}`;
}
