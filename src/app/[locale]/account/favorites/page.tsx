"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Heart, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PublicListingCard } from "@/components/public-site/PublicListingCard";
import { PublicPagination } from "@/components/public-site/PublicPagination";
import { useFavoriteListings, useRemoveFavorite } from "@/lib/api/favorites";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { Link, useRouter } from "@/i18n/navigation";

const PAGE_SIZE = 12;

export default function AccountFavoritesPage() {
  const t = useTranslations("account.favorites");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [page, setPage] = useState(1);
  const favoritesQuery = useFavoriteListings(page, PAGE_SIZE, isHydrated && isAuthenticated);
  const removeFavorite = useRemoveFavorite();
  const result = favoritesQuery.data?.data;
  const rows = result?.rows ?? [];
  const pageCount = Math.max(1, Math.ceil((result?.count ?? 0) / PAGE_SIZE));

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/account/favorites")}`);
    }
  }, [isAuthenticated, isHydrated, router]);

  function changePage(nextPage: number) {
    const safePage = Math.min(pageCount, Math.max(1, nextPage));
    setPage(safePage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function unsave(listingId: string) {
    if (removeFavorite.isPending) return;
    removeFavorite.mutate(listingId, {
      onSuccess: () => toast.success(t("unsaveToast")),
      onError: (error) => toast.apiError(error, "Không bỏ lưu được tin. Vui lòng thử lại."),
    });
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
        >
          <ArrowLeft className="size-4" /> {t("backHome")}
        </Link>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#e8e2d8] pb-6">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">{t("eyebrow")}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">{t("title")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600" aria-live="polite">
              {favoritesQuery.isFetching && result
                ? t("refreshing")
                : t("countDescription", { count: result?.count ?? 0 })}
            </p>
          </div>
          <Heart className="hidden size-8 text-[#b85e15] sm:block" aria-hidden="true" />
        </div>

        {!isHydrated || (isAuthenticated && favoritesQuery.isLoading) ? (
          <div
            className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 xl:grid-cols-4"
            aria-label={t("loadingAriaLabel")}
            aria-busy="true"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-72 animate-pulse rounded-xl bg-slate-200/70" />
            ))}
          </div>
        ) : favoritesQuery.isError ? (
          <div
            role="alert"
            className="mt-8 border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
          >
            {t("loadError")}
            <button
              type="button"
              onClick={() => void favoritesQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-4"
            >
              {t("retry")}
            </button>
          </div>
        ) : rows.length ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
              {rows.map((row) =>
                row.listing ? (
                  <PublicListingCard key={row.listing_id} listing={row.listing} saved />
                ) : (
                  <article
                    key={row.listing_id}
                    className="flex h-full flex-col justify-between border border-dashed border-slate-300 bg-white p-5"
                  >
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-slate-500">
                        {t("unavailableEyebrow")}
                      </p>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {t("unavailableDescription")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => unsave(row.listing_id)}
                      disabled={removeFavorite.isPending}
                      className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-[#9b3f31] transition hover:border-[#9b3f31] disabled:cursor-wait disabled:opacity-60"
                    >
                      {t("unsaveThis")}
                    </button>
                  </article>
                ),
              )}
            </div>
            <PublicPagination
              page={result?.page ?? page}
              pageCount={pageCount}
              onChange={changePage}
              label={t("paginationLabel")}
            />
          </>
        ) : (
          <div className="mt-8 border border-dashed border-slate-300 bg-[#fbfaf7] px-6 py-14 text-center">
            <Search className="mx-auto size-7 text-slate-400" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">{t("emptyTitle")}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              {t("emptyDescription")}
            </p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0d2f5b]"
            >
              {t("goToFindRoom")}
            </Link>
          </div>
        )}
      </section>
      <PublicSiteFooter />
    </main>
  );
}
