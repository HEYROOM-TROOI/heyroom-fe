"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import {
  BellRing,
  ShieldCheck,
  ShieldAlert,
  MonitorSmartphone,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores";
import {
  registerNotificationDevice,
  useGetNotificationDevices,
  useGetNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/api/endpoints/notifications";
import {
  currentPushPermission,
  currentSubscriptionId,
  enableWebPush,
  isPushConfigured,
} from "@/lib/onesignal";

const PUSH_TOGGLE_TYPES = [
  "announcement",
  "reminder",
  "billing",
  "payment",
  "contract",
  "incident",
  "system_alert",
  "security_alert",
] as const;

/**
 * Task 45 §4.4 — user push settings: browser permission, SDK subscription and
 * backend registration are reported as SEPARATE states; category toggles only
 * control the push channel (in-app inbox is always on).
 */
export function PushSettingsCard() {
  const t = useTranslations("notifications");
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const [busy, setBusy] = useState(false);

  const pushPermission = currentPushPermission();
  const subscriptionId = currentSubscriptionId();

  const { data: devicesData, refetch: refetchDevices } = useGetNotificationDevices({
    query: { enabled: Boolean(userId) },
  });
  const { data: prefsData } = useGetNotificationPreferences({
    query: { enabled: Boolean(userId) },
  });

  const updatePrefs = useUpdateNotificationPreferences({
    mutation: {
      onSuccess: () => {
        toast.success(t("settings.savedToast"));
        void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      },
      onError: (error: unknown) => toast.apiError(error, t("settings.saveError")),
    },
  });

  const backendRegistered = Boolean(
    (devicesData?.data?.devices ?? []).some(
      (device) =>
        device.platform === "web" &&
        device.is_active &&
        device.one_signal_subscription_id === subscriptionId &&
        subscriptionId,
    ),
  );

  const handleEnable = async () => {
    if (!isPushConfigured()) {
      toast.info(t("bell.pushNotConfigured"));
      return;
    }
    setBusy(true);
    const result = await enableWebPush(async (deviceId, subId) => {
      await registerNotificationDevice({
        platform: "web",
        device_id: deviceId,
        one_signal_subscription_id: subId,
        device_name: navigator.userAgent.slice(0, 120),
      });
    });
    setBusy(false);
    if (result.permission !== "granted") {
      toast.info(t("bell.pushDenied"));
      return;
    }
    if (!result.subscriptionId) {
      toast.info(t("bell.pushSubscriptionPending"));
      return;
    }
    if (!result.registered) {
      toast.info(t("bell.pushRegisterFailed"));
      return;
    }
    toast.success(t("bell.pushEnabled"));
    await refetchDevices();
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const toggleType = (
    notificationType: (typeof PUSH_TOGGLE_TYPES)[number],
    enabled: boolean,
  ) => {
    updatePrefs.mutate({
      data: {
        items: [{ notification_type: notificationType, channel: "push", is_enabled: enabled }],
      } as never,
    });
  };

  const prefMap = new Map(
    (prefsData?.data?.preferences ?? []).map((pref) => [
      pref.notification_type,
      pref.is_enabled,
    ]),
  );

  const stateRows = [
    {
      label: t("settings.browserPermission"),
      value:
        pushPermission === "granted"
          ? t("settings.state.granted")
          : pushPermission === "denied"
            ? t("settings.state.denied")
            : t("settings.state.default"),
      icon: pushPermission === "granted" ? ShieldCheck : ShieldAlert,
      ok: pushPermission === "granted",
    },
    {
      label: t("settings.sdkSubscription"),
      value: subscriptionId ? t("settings.state.active") : t("settings.state.missing"),
      icon: MonitorSmartphone,
      ok: Boolean(subscriptionId),
    },
    {
      label: t("settings.backendRegistration"),
      value: backendRegistered ? t("settings.state.active") : t("settings.state.missing"),
      icon: BellRing,
      ok: backendRegistered,
    },
  ];

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>{t("settings.title")}</CardTitle>
        {(pushPermission !== "granted" || !subscriptionId || !backendRegistered) && (
          <Button
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={handleEnable}
            disabled={busy}
          >
            {busy ? t("settings.enabling") : t("settings.enableAction")}
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {pushPermission === "denied" && (
          <p
            className="rounded-lg p-3 text-xs"
            style={{ background: "var(--surface-subtle)", color: "var(--text-muted)" }}
          >
            {t("bell.pushDeniedHint")}
          </p>
        )}
        <div className="grid gap-2">
          {stateRows.map(({ label, value, icon: Icon, ok }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 rounded-lg border p-3"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                <span className="truncate text-sm">{label}</span>
              </span>
              <Badge variant={ok ? "success" : "warning"}>{value}</Badge>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">{t("settings.categoriesTitle")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {PUSH_TOGGLE_TYPES.map((notificationType) => (
              <label
                key={notificationType}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
                style={{ borderColor: "var(--border)" }}
              >
                <span className="truncate text-sm">
                  {t(`create.type.${notificationType}`)}
                </span>
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={prefMap.get(notificationType) ?? true}
                  disabled={updatePrefs.isPending}
                  onChange={(event) => toggleType(notificationType, event.target.checked)}
                />
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
            {t("settings.inAppAlwaysOn")}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
