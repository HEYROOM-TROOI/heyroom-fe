"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores";
import { registerNotificationDevice } from "@/api/endpoints/notifications";
import {
  isPushConfigured,
  onesignalLogin,
  onesignalLogout,
  registerWebDevice,
} from "@/lib/onesignal";

/**
 * Task 43 §6.5 — OneSignal identity lifecycle:
 * - load and login(user.id) when the HeyRoom session appears; guests do not load the SDK,
 * - logout() when it disappears so subscriptions never cross accounts,
 * - register the web push subscription (if any) with the BE devices API.
 */
export function OneSignalProvider() {
  const userId = useAuthStore((state) => state.user?.id);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isPushConfigured()) return;
    // The bell's explicit opt-in grants permission after mount — re-run the
    // device registration once the subscription exists.
    const onPushEnabled = () => {
      void registerWebDevice(async (deviceId, subscriptionId) => {
        try {
          await registerNotificationDevice({
            platform: "web",
            device_id: deviceId,
            one_signal_subscription_id: subscriptionId,
            device_name: navigator.userAgent.slice(0, 120),
          });
        } catch {
          // best-effort
        }
      });
    };
    window.addEventListener("heyroom:push-enabled", onPushEnabled);
    return () => window.removeEventListener("heyroom:push-enabled", onPushEnabled);
  }, []);

  useEffect(() => {
    if (!isPushConfigured() || !isHydrated) return;
    if (isAuthenticated && userId) {
      void onesignalLogin(userId).then(() =>
        registerWebDevice(async (deviceId, subscriptionId) => {
          try {
            await registerNotificationDevice({
              platform: "web",
              device_id: deviceId,
              one_signal_subscription_id: subscriptionId,
              device_name: navigator.userAgent.slice(0, 120),
            });
            void queryClient.invalidateQueries({ queryKey: ["notifications"] });
          } catch {
            // Device registration is best-effort; the inbox still works.
          }
        }),
      );
    } else {
      void onesignalLogout();
    }
  }, [isAuthenticated, isHydrated, userId, queryClient]);

  return null;
}
