"use client";

import { MessageCircleWarning } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { ASSISTANT_NOTICE_KEY } from "@/components/assistant/DataNotice";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link, useRouter } from "@/i18n/navigation";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useAuthStore } from "@/lib/stores";

export default function AssistantPage() {
  const t = useTranslations("assistant");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [noticeAcked, setNoticeAcked] = useState(() => {
    try {
      return (
        typeof window !== "undefined" && localStorage.getItem(ASSISTANT_NOTICE_KEY) === "1"
      );
    } catch {
      return false;
    }
  });

  const capabilitiesQuery = useAiCapabilities(isHydrated && isAuthenticated);
  const capabilities = capabilitiesQuery.data?.data;
  const available = !!capabilities?.enabled && (capabilities.tools?.length ?? 0) > 0;

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/assistant")}`);
    }
  }, [isAuthenticated, isHydrated, router]);

  const ackNotice = () => {
    try {
      localStorage.setItem(ASSISTANT_NOTICE_KEY, "1");
    } catch {
      // localStorage unavailable — the notice reappears next visit.
    }
    setNoticeAcked(true);
  };

  return (
    <main className="flex min-h-dvh flex-col bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e8e2d8] pb-5">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">{t("eyebrow")}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {t("title")}
            </h1>
          </div>
          {capabilities?.quota && (
            <p className="text-xs text-slate-500" aria-live="polite">
              {t("quota", {
                used: capabilities.quota.used_today,
                limit: capabilities.quota.limit_today,
              })}
            </p>
          )}
        </div>
        {capabilities?.degraded && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <MessageCircleWarning className="size-4 shrink-0" aria-hidden="true" />
            <span>{t("degraded")}</span>
            <Link href="/find-room" className="font-semibold underline underline-offset-4">
              {t("unavailable.browse")}
            </Link>
          </div>
        )}
        <div className="mt-5 flex min-h-0 flex-1 flex-col border border-[#e8e2d8] bg-white sm:rounded-2xl">
          {!isHydrated || !isAuthenticated || capabilitiesQuery.isLoading ? (
            <div className="flex flex-1 items-center justify-center p-10">
              <span
                className="size-6 animate-pulse rounded-full bg-slate-200"
                aria-hidden="true"
              />
            </div>
          ) : capabilitiesQuery.isError ? (
            <div role="alert" className="p-6 text-sm text-rose-900">
              {t("errors.generic")}
              <button
                type="button"
                onClick={() => void capabilitiesQuery.refetch()}
                className="ml-2 font-semibold underline underline-offset-4"
              >
                {t("errors.retry")}
              </button>
            </div>
          ) : !available ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-14 text-center">
              <MessageCircleWarning className="size-8 text-slate-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold">{t("unavailable.title")}</h2>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                {t("unavailable.description")}
              </p>
              <Link
                href="/find-room"
                className="inline-flex min-h-11 items-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0e2f59]"
              >
                {t("unavailable.browse")}
              </Link>
            </div>
          ) : (
            <AssistantChat noticeAcked={noticeAcked} onAckNotice={ackNotice} />
          )}
        </div>
      </section>
      <PublicSiteFooter />
    </main>
  );
}
