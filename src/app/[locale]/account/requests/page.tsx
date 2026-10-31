"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { useMyPropertyInquiries } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";
import { useFormat } from "@/lib/i18n/use-format";
import { Link, useRouter } from "@/i18n/navigation";

const PAGE_SIZE = 20;

export default function AccountRequestsPage() {
  const t = useTranslations("account.requests");
  const fmt = useFormat();
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [page, setPage] = useState(1);
  const inquiriesQuery = useMyPropertyInquiries(
    page,
    PAGE_SIZE,
    isHydrated && isAuthenticated,
  );
  const result = inquiriesQuery.data?.data;
  const pages = Math.max(1, Math.ceil((result?.count ?? 0) / PAGE_SIZE));

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/account/requests")}`);
    }
  }, [isAuthenticated, isHydrated, router]);

  // Date-only values keep their calendar date via the format helpers; empty or
  // invalid values fall back to the "not set" label like the original helper.
  const formatDate = (value: string | null, includeTime = false) => {
    if (!value) return t("noDate");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
    if (Number.isNaN(date.getTime())) return t("noDate");
    return includeTime ? fmt.dateTime(value) : fmt.date(value);
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
        >
          <ArrowLeft className="size-4" /> {t("backHome")}
        </Link>
        <div className="mt-6 flex items-end justify-between gap-4 border-b border-[#e8e2d8] pb-6">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">{t("eyebrow")}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">{t("title")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{t("subtitle")}</p>
          </div>
          <MessageCircle className="hidden size-8 text-[#123b70] sm:block" />
        </div>

        {!isHydrated || (isAuthenticated && inquiriesQuery.isLoading) ? (
          <div className="mt-8 space-y-4" aria-label={t("loadingAriaLabel")} aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : inquiriesQuery.isError ? (
          <div
            role="alert"
            className="mt-8 border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
          >
            {t("loadError")}
            <button
              type="button"
              onClick={() => void inquiriesQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-4"
            >
              {t("retry")}
            </button>
          </div>
        ) : result?.rows.length ? (
          <div className="mt-8 space-y-4">
            {result.rows.map((inquiry) => (
              <article
                key={inquiry.id}
                className="border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#b85e15] uppercase">
                      {inquiry.request_type === "VIEWING" ? t("typeViewing") : t("typeRental")}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {inquiry.property_name ?? t("unnamedProperty")}
                      {inquiry.room_name ? ` · ${inquiry.room_name}` : ""}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${inquiry.status === "PENDING" ? "bg-amber-50 text-amber-800" : inquiry.status === "DECLINED" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}
                  >
                    {t(`status.${inquiry.status}`)}
                  </span>
                </div>
                <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  {inquiry.request_type === "VIEWING" && (
                    <div>
                      <dt className="text-xs text-slate-500">
                        <CalendarDays className="mr-1 inline size-3.5" /> {t("preferredTime")}
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {formatDate(inquiry.preferred_at, true)}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-xs text-slate-500">
                      <Clock3 className="mr-1 inline size-3.5" /> {t("sentAt")}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                      {formatDate(inquiry.created_at, true)}
                    </dd>
                  </div>
                </dl>
                {inquiry.message && (
                  <p className="mt-4 text-sm leading-6 whitespace-pre-line text-slate-600">
                    {inquiry.message}
                  </p>
                )}
                {inquiry.owner_note && (
                  <div className="mt-4 border-l-2 border-[#123b70] bg-[#f5f8fc] px-4 py-3">
                    <p className="text-xs font-semibold text-[#123b70]">{t("ownerNote")}</p>
                    <p className="mt-1 text-sm leading-6 whitespace-pre-line text-slate-700">
                      {inquiry.owner_note}
                    </p>
                  </div>
                )}
              </article>
            ))}
            <nav
              aria-label={t("paginationAriaLabel")}
              className="flex items-center justify-between border-t border-slate-200 pt-5"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                <ArrowLeft className="size-4" /> {t("prev")}
              </button>
              <span className="text-sm text-slate-600">{t("pageInfo", { page, pages })}</span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pages, current + 1))}
                disabled={page >= pages}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                {t("next")} <ArrowRight className="size-4" />
              </button>
            </nav>
          </div>
        ) : (
          <div className="mt-8 border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <MessageCircle className="mx-auto size-7 text-slate-400" />
            <h2 className="mt-4 text-lg font-semibold">{t("emptyTitle")}</h2>
            <p className="mt-2 text-sm text-slate-600">{t("emptyDescription")}</p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white"
            >
              {t("findRoom")}
            </Link>
          </div>
        )}
      </section>
      <PublicSiteFooter />
    </main>
  );
}
