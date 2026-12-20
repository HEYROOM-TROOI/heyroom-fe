"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import baseConfig from "@/lib/configs/base";
import { useAuthStore } from "@/lib/stores";
import { messagingApi, messagingKeys, setMessagingFallbackPolling } from "@/lib/api/messaging";

/**
 * Thin realtime channel (MESSAGING §7.4): the server only signals that something changed
 * (`msg.*`, `conv.*`, `typing`); data is always re-read over REST through TanStack Query.
 * While the socket is down, messaging queries fall back to polling.
 */
type RealtimeEvent =
  | {
      type: "msg.created" | "msg.deleted" | "msg.pinned";
      conversation_id: string;
      message_id: string;
    }
  | { type: "conv.updated" | "conv.added" | "conv.removed"; conversation_id: string }
  | { type: "typing"; conversation_id: string; user_label: string };

export interface RealtimeContextValue {
  connected: boolean;
  sendTyping: (conversationId: string) => void;
  typingIn: (conversationId: string) => string[];
}

export const RealtimeContext = createContext<RealtimeContextValue>({
  connected: false,
  sendTyping: () => {},
  typingIn: () => [],
});

const TYPING_VISIBLE_MS = 4000;
const MAX_BACKOFF_MS = 30_000;
/** Close code the server uses for a missing/expired access token (wsServer.ts). */
const UNAUTHORIZED_CLOSE = 4401;

function socketUrl(): string | null {
  const api = baseConfig.backendDomain;
  if (!api) return null;
  return `${api.replace(/\/+$/, "").replace(/^http/, "ws")}/api/v1/ws`;
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [connected, setConnected] = useState(false);
  const [typing, setTyping] = useState<Record<string, Record<string, number>>>({});
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const url = socketUrl();
    if (!isAuthenticated || !url) return;
    let stopped = false;
    let attempt = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const onEvent = (event: RealtimeEvent) => {
      if (event.type === "typing") {
        setTyping((prev) => ({
          ...prev,
          [event.conversation_id]: {
            ...prev[event.conversation_id],
            [event.user_label]: Date.now(),
          },
        }));
        return;
      }
      if (event.type.startsWith("msg.")) {
        void qc.invalidateQueries({ queryKey: messagingKeys.messages(event.conversation_id) });
      } else {
        void qc.invalidateQueries({
          queryKey: messagingKeys.conversation(event.conversation_id),
        });
      }
      void qc.invalidateQueries({ queryKey: messagingKeys.inboxAll });
      void qc.invalidateQueries({ queryKey: messagingKeys.unread });
    };

    const connect = () => {
      if (stopped) return;
      const socket = new WebSocket(url);
      socketRef.current = socket;
      socket.onopen = () => {
        attempt = 0;
        setConnected(true);
        setMessagingFallbackPolling(false);
        // Anything missed while offline is re-read once. A report review is left alone:
        // every read of it writes an audit row (MESSAGING_REPORT_VIEWED).
        void qc.invalidateQueries({
          queryKey: messagingKeys.all,
          predicate: (query) => query.queryKey[1] !== "report",
        });
      };
      socket.onmessage = (message) => {
        try {
          onEvent(JSON.parse(String(message.data)) as RealtimeEvent);
        } catch {
          /* ignore malformed frames */
        }
      };
      socket.onclose = (event) => {
        setConnected(false);
        if (socketRef.current === socket) socketRef.current = null;
        if (stopped) return;
        setMessagingFallbackPolling(true);
        if (event.code === UNAUTHORIZED_CLOSE) {
          // The access cookie expired: one REST call lets the auth interceptor refresh it
          // before the next attempt (a socket handshake cannot trigger the refresh itself).
          void messagingApi.unread().catch(() => undefined);
        }
        const delay = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attempt);
        attempt += 1;
        retry = setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socketRef.current?.close();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, qc]);

  // Drop typing marks once they are stale.
  useEffect(() => {
    const timer = setInterval(() => {
      const cutoff = Date.now() - TYPING_VISIBLE_MS;
      setTyping((prev) => {
        let changed = false;
        const next: typeof prev = {};
        for (const [conv, users] of Object.entries(prev)) {
          const kept = Object.fromEntries(
            Object.entries(users).filter(([, at]) => at > cutoff),
          );
          if (Object.keys(kept).length !== Object.keys(users).length) changed = true;
          if (Object.keys(kept).length) next[conv] = kept;
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sendTyping = useCallback((conversationId: string) => {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "typing", conversation_id: conversationId }));
    }
  }, []);

  const typingIn = useCallback(
    (conversationId: string) => Object.keys(typing[conversationId] ?? {}),
    [typing],
  );

  const value = useMemo(
    () => ({ connected, sendTyping, typingIn }),
    [connected, sendTyping, typingIn],
  );
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
