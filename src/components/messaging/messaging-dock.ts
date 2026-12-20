"use client";

import { create } from "zustand";
import { messagesHref } from "./messages-href";

export type DockTab = "ai" | "messages";

/**
 * Rumi's panel (INBOX_PLACEMENT step 2): one floating entry with a "Rumi · AI" tab and a "Tin nhắn" tab.
 * `available` is set by FloatingAssistant while it is on the page, so callers know the panel can take over.
 */
interface MessagingDockState {
  available: boolean;
  open: boolean;
  tab: DockTab;
  conversationId: string | null;
  setAvailable: (available: boolean) => void;
  setOpen: (open: boolean) => void;
  setTab: (tab: DockTab) => void;
  /** Opens the panel on the messages tab, at a conversation or at the list. */
  show: (conversationId: string | null) => void;
}

export const useMessagingDock = create<MessagingDockState>((set) => ({
  available: false,
  open: false,
  tab: "ai",
  conversationId: null,
  setAvailable: (available) => set({ available }),
  setOpen: (open) => set({ open }),
  setTab: (tab) => set({ tab }),
  show: (conversationId) => set({ open: true, tab: "messages", conversationId }),
}));

/** Same breakpoint as Rumi's panel: a side panel from `sm`, a bottom sheet below. */
const DESKTOP_QUERY = "(min-width: 640px)";

/**
 * Opens one of your own conversations: in Rumi's panel on a computer when Rumi is on the page (you stay where
 * you are), otherwise on the personal inbox page — the small screen keeps the full page (Baymard: floating
 * chat is cramped on phones).
 */
export function openOwnConversation(push: (href: string) => void, conversationId?: string) {
  const dock = useMessagingDock.getState();
  if (dock.available && window.matchMedia(DESKTOP_QUERY).matches) {
    dock.show(conversationId ?? null);
    return;
  }
  push(messagesHref(conversationId));
}
