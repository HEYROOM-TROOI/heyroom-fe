"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useLocale } from "next-intl";
import {
  getGetNotificationsQueryKey,
  getGetUnreadNotificationCountQueryKey,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/api/endpoints/notifications";
import type {
  GetNotificationsParams,
  NotificationCategory,
  NotificationInboxItem,
} from "@/api/models";
import { useAuthStore } from "@/lib/stores";

export type InboxTab = "action" | "unread" | "all";

/** Every notification list and both counters (the counter key does not share the list prefix). */
export function refreshNotifications(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
  void queryClient.invalidateQueries({ queryKey: getGetUnreadNotificationCountQueryKey() });
}

/**
 * The inbox for a tab and an optional group, newest first, a page at a time ("Xem thêm").
 * Titles come back in the UI language (catalog notices); older notices keep their stored text.
 */
export function useNotificationInbox({
  tab,
  category,
  pageSize = 20,
  enabled = true,
}: {
  tab: InboxTab;
  category?: NotificationCategory | null;
  pageSize?: number;
  enabled?: boolean;
}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locale = useLocale() === "en" ? "en" : "vi";
  const params: GetNotificationsParams = {
    pageSize,
    locale,
    ...(tab === "action" ? { level: "action" } : {}),
    ...(tab === "unread" ? { unread_only: "true" } : {}),
    ...(category ? { category } : {}),
  };
  const query = useInfiniteQuery({
    queryKey: [...getGetNotificationsQueryKey(params), "infinite"],
    queryFn: ({ pageParam, signal }) =>
      getNotifications({ ...params, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const data = last.data;
      return data && data.page * data.pageSize < data.count ? data.page + 1 : undefined;
    },
    enabled: enabled && isAuthenticated,
  });
  const rows: NotificationInboxItem[] =
    query.data?.pages.flatMap((page) => page.data?.rows ?? []) ?? [];
  const counts = query.data?.pages[0]?.data?.counts;
  return { ...query, rows, counts };
}

export function useNotificationActions() {
  const queryClient = useQueryClient();
  const markRead = useMutation({
    mutationFn: (receiptId: string) => markNotificationRead(receiptId),
    onSuccess: () => refreshNotifications(queryClient),
  });
  const markAll = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => refreshNotifications(queryClient),
  });
  return { markRead, markAll };
}
