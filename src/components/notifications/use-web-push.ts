"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetNotificationDevicesQueryKey,
  registerNotificationDevice,
} from "@/api/endpoints/notifications";
import { currentPushPermission, enableWebPush, isPushConfigured } from "@/lib/onesignal";
import { toast } from "@/lib/utils/toast";

/**
 * Web push opt-in (Task 45 §4.4), shared by the bell's prompt and the settings: the browser permission prompt
 * opens only after a click, and each step (permission, SDK subscription, device registration) is reported
 * honestly — never "enabled" before the device is registered.
 */
export function useWebPush() {
  const t = useTranslations("notifications.bell");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const permission = currentPushPermission();

  const enable = async (): Promise<boolean> => {
    if (!isPushConfigured()) {
      toast.info(t("pushNotConfigured"));
      return false;
    }
    setBusy(true);
    const result = await enableWebPush(async (deviceId, subscriptionId) => {
      await registerNotificationDevice({
        platform: "web",
        device_id: deviceId,
        one_signal_subscription_id: subscriptionId,
        device_name: navigator.userAgent.slice(0, 120),
      });
    });
    setBusy(false);
    if (result.permission !== "granted") {
      toast.info(t("pushDenied"));
      return false;
    }
    if (!result.subscriptionId) {
      toast.info(t("pushSubscriptionPending"));
      return false;
    }
    if (!result.registered) {
      toast.info(t("pushRegisterFailed"));
      return false;
    }
    toast.success(t("pushEnabled"));
    void queryClient.invalidateQueries({ queryKey: getGetNotificationDevicesQueryKey() });
    window.dispatchEvent(new CustomEvent("heyroom:push-enabled"));
    return true;
  };

  return { permission, busy, enable };
}
