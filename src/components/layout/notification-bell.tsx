"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import {
  registerNotificationDevice,
  useGetNotifications,
  useGetUnreadNotificationCount,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "@/api/endpoints/notifications";
import { useInvalidate } from "@/lib/query/invalidate";
import { currentPushPermission, enableWebPush, isPushConfigured } from "@/lib/onesignal";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
};

/**
 * Dashboard notification bell (Task 43 §7.2): unread badge from the API,
 * recent in-app receipts, mark-read (single + all) and an explicit web-push
 * opt-in action — the native permission prompt only opens after this click.
 */
export function NotificationBell() {
  const t = useTranslations("notifications.bell");
  const tRoot = useTranslations("notifications");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const invalidate = useInvalidate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [pushState, setPushState] = useState<"idle" | "requesting">("idle");

  const { data: unreadData } = useGetUnreadNotificationCount({
    query: { enabled: isAuthenticated, refetchInterval: 60_000 },
  });
  const { data: inboxData, isLoading } = useGetNotifications(
    { page: 1, pageSize: 6 },
    { query: { enabled: isAuthenticated && open } },
  );
  const markRead = useMarkNotificationRead({
    mutation: {
      onSuccess: () => {
        void invalidate.resource("notifications");
        // unread-count has its own single-string query key that the resource
        // prefix does not match — refresh it explicitly for the badge.
        void queryClient.invalidateQueries({
          queryKey: ["/api/v1/notifications/unread-count"],
        });
      },
    },
  });
  const markAllRead = useMarkAllNotificationsRead({
    mutation: {
      onSuccess: () => {
        void invalidate.resource("notifications");
        void queryClient.invalidateQueries({
          queryKey: ["/api/v1/notifications/unread-count"],
        });
      },
      onError: (error: unknown) => toast.apiError(error, t("markAllError")),
    },
  });

  const unreadCount = unreadData?.data?.count ?? 0;
  const rows = inboxData?.data?.rows ?? [];
  const pushPermission = currentPushPermission();

  const handleEnablePush = async () => {
    if (!isPushConfigured()) {
      toast.info(t("pushNotConfigured"));
      return;
    }
    setPushState("requesting");
    // Task 45 §4.4: report each step honestly — browser permission, SDK
    // subscription and backend registration are separate states.
    const result = await enableWebPush(async (deviceId, subscriptionId) => {
      await registerNotificationDevice({
        platform: "web",
        device_id: deviceId,
        one_signal_subscription_id: subscriptionId,
        device_name: navigator.userAgent.slice(0, 120),
      });
    });
    setPushState("idle");
    if (result.permission !== "granted") {
      toast.info(t("pushDenied"));
      return;
    }
    if (!result.subscriptionId) {
      // Permission granted but the SDK has not produced a subscription yet —
      // never claim success (Task 45 §5: no false success).
      toast.info(t("pushSubscriptionPending"));
      return;
    }
    if (!result.registered) {
      toast.info(t("pushRegisterFailed"));
      return;
    }
    toast.success(t("pushEnabled"));
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    window.dispatchEvent(new CustomEvent("heyroom:push-enabled"));
  };

  const handleOpenItem = (
    receiptId: string,
    deepLink: string | null,
    readAt: string | null,
  ) => {
    if (!readAt) markRead.mutate({ receiptId });
    setOpen(false);
    // Internal routes only (BE validates the allow-list); the target page
    // re-checks resource permission after auth (Task 43 §NTF-11).
    if (deepLink && deepLink.startsWith("/") && !deepLink.startsWith("//")) {
      router.push(deepLink);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          aria-label={t("openAria")}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors"
          style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white"
              style={{ background: "var(--danger)" }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-90 p-0"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {t("title")}
          </p>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              {t("markAll")}
            </Button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <p
              className="px-4 py-6 text-center text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              {tRoot("recent.loading")}
            </p>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <BellRing className="h-8 w-8 opacity-30" />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {tRoot("recent.empty")}
              </p>
            </div>
          ) : (
            rows.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenItem(item.id, item.deep_link, item.read_at)}
                className="flex w-full flex-col gap-0.5 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-black/[0.03]"
                style={{ borderColor: "var(--border)" }}
              >
                <span className="flex items-center gap-2">
                  {!item.read_at && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                  )}
                  <span
                    className="truncate text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.title}
                  </span>
                </span>
                {item.body && (
                  <span
                    className="line-clamp-2 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.body}
                  </span>
                )}
                <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {new Date(item.created_at).toLocaleString(undefined, TIME_OPTIONS)}
                </span>
              </button>
            ))
          )}
        </div>

        {(pushPermission === "default" || pushPermission === "denied") && (
          <div className="border-t px-4 py-3" style={{ borderColor: "var(--border)" }}>
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={handleEnablePush}
              disabled={pushState === "requesting"}
            >
              {pushPermission === "denied" ? t("pushHowToEnable") : t("enablePush")}
            </Button>
            {pushPermission === "denied" && (
              <p className="mt-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                {t("pushDeniedHint")}
              </p>
            )}
          </div>
        )}

        <div
          className="border-t px-4 py-2 text-center"
          style={{ borderColor: "var(--border)" }}
        >
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setOpen(false);
              router.push("/notifications");
            }}
          >
            {tRoot("recent.viewAll")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
