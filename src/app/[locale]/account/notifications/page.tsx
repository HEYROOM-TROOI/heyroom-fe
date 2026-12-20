"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores/auth.store";

/** Notifications for signed-in users on the public site (the bell's "See all"); dashboards use /{role}/notifications. */
export default function AccountNotificationsPage() {
  const t = useTranslations("notifications.center");
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/notifications")}`);
  }, [isHydrated, isAuthenticated, router]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{t("description")}</p>
        {isAuthenticated ? <NotificationCenter /> : null}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
