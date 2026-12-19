"use client";

import { Suspense, useEffect } from "react";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { MessagesScreen } from "@/components/messaging/MessagesScreen";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores/auth.store";

/** Messages for signed-in users without a dashboard role (inquiries, HeyRoom support). */
export default function AccountMessagesPage() {
  const t = useTranslations("messaging");
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/messages")}`);
  }, [isHydrated, isAuthenticated, router]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{t("description")}</p>
        {isAuthenticated ? (
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
            <MessagesScreen role="user" />
          </Suspense>
        ) : null}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
