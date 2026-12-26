"use client";

import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, MonitorSmartphone } from "lucide-react";
import {
  getGetNotificationPreferencesQueryKey,
  useGetNotificationDevices,
  useGetNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/api/endpoints/notifications";
import type { NotificationCategory } from "@/api/models";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { currentSubscriptionId } from "@/lib/onesignal";
import { useInstallSheet, useInstallWay } from "@/lib/pwa/install";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { CATEGORY_META, NOTIFICATION_CATEGORIES } from "./notification-meta";
import { useWebPush } from "./use-web-push";

/** Push on this browser + push on/off per group (in-app always stays on; account & security is locked on). */
export function NotificationSettings({ id }: { id?: string }) {
  const t = useTranslations("notifications.center");
  const tPwa = useTranslations("pwa.iosPush");
  const onIphoneBrowser = useInstallWay() === "ios";
  const openInstall = useInstallSheet((state) => state.setOpen);
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const push = useWebPush();
  const { data: prefsData } = useGetNotificationPreferences({
    query: { enabled: Boolean(userId) },
  });
  const { data: devicesData } = useGetNotificationDevices({
    query: { enabled: Boolean(userId) },
  });
  const update = useUpdateNotificationPreferences({
    mutation: {
      onSuccess: (response) => {
        queryClient.setQueryData(getGetNotificationPreferencesQueryKey(), response);
        toast.success(t("settings.saved"));
      },
      onError: (error: unknown) => toast.apiError(error, t("settings.saveError")),
    },
  });

  const subscriptionId = currentSubscriptionId();
  const registered = (devicesData?.data?.devices ?? []).some(
    (device) =>
      device.platform === "web" &&
      device.is_active &&
      Boolean(subscriptionId) &&
      device.one_signal_subscription_id === subscriptionId,
  );
  const deviceOn = push.permission === "granted" && registered;
  const deviceLabel =
    push.permission === "unsupported"
      ? t("settings.deviceUnsupported")
      : push.permission === "denied"
        ? t("settings.deviceBlocked")
        : deviceOn
          ? t("settings.deviceOn")
          : t("settings.deviceOff");
  const byCategory = new Map(
    (prefsData?.data?.categories ?? []).map((item) => [item.category, item]),
  );

  const toggle = (category: NotificationCategory, pushEnabled: boolean) =>
    update.mutate({ data: { categories: [{ category, push_enabled: pushEnabled }] } });

  return (
    <section
      id={id}
      className="border-brand-line bg-brand-cream rounded-2xl border px-5 py-5"
      aria-labelledby="notification-settings-title"
    >
      <h2 id="notification-settings-title" className="text-base font-semibold text-slate-900">
        {t("settings.title")}
      </h2>
      <p className="mt-0.5 mb-4 text-[13px] text-slate-500">{t("settings.description")}</p>

      <div className="border-brand-line mb-2 flex flex-wrap items-center gap-3 rounded-xl border bg-white px-4 py-3">
        <MonitorSmartphone className="text-brand-navy size-5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 text-sm font-medium text-slate-800 max-sm:basis-[calc(100%-2rem)]">
          {onIphoneBrowser ? tPwa("body") : deviceLabel}
        </span>
        {onIphoneBrowser ? (
          <Button size="sm" onClick={() => openInstall(true)}>
            {tPwa("action")}
          </Button>
        ) : !deviceOn && push.permission === "default" ? (
          <Button size="sm" onClick={() => void push.enable()} disabled={push.busy}>
            {push.busy ? t("settings.enabling") : t("settings.enable")}
          </Button>
        ) : null}
      </div>

      <ul>
        {NOTIFICATION_CATEGORIES.map((category) => {
          const { icon: Icon, tile } = CATEGORY_META[category];
          const pref = byCategory.get(category);
          const locked = pref?.locked ?? category === "account";
          return (
            <li
              key={category}
              className="border-brand-line-soft flex items-center gap-3 border-t py-2.5"
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-[10px]",
                  tile,
                )}
                aria-hidden
              >
                <Icon className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  id={`ntf-pref-${category}`}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  {t(`category.${category}`)}
                  {locked ? (
                    <Lock
                      className="size-3.5 text-slate-400"
                      aria-label={t("settings.lockedLabel")}
                    />
                  ) : null}
                </span>
                <span className="block text-[13px] text-slate-500">
                  {t(`categoryHint.${category}`)}
                </span>
              </span>
              <Switch
                aria-labelledby={`ntf-pref-${category}`}
                checked={locked ? true : (pref?.push_enabled ?? true)}
                disabled={locked || update.isPending || !prefsData}
                onCheckedChange={(checked) => toggle(category, checked)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
