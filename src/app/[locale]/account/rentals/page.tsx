"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Home, Search } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { RentedRoomReviews } from "@/components/reviews/RentedRoomReviews";
import { Link, useRouter } from "@/i18n/navigation";
import { useRentals, type RentalProcess } from "@/lib/api/rentals";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

/** "Hoạt động thuê": every request of the signed-in user, resuming at its checkpoint. */
export default function MyRentalsPage() {
  const t = useTranslations("contracts.rentals");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const query = useRentals("mine", isHydrated && isAuthenticated);
  const rows = query.data?.data?.rows ?? [];

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/rentals")}`);
  }, [isAuthenticated, isHydrated, router]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> {t("tenant.backToAccount")}
        </Link>
        <p className="mt-9 text-sm font-semibold tracking-wide text-[#b85e15] uppercase">
          {t("tenant.eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("tenant.listTitle")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          {t("tenant.listSubtitle")}
        </p>

        {query.isLoading ? (
          <div className="mt-8 h-40 animate-pulse rounded-2xl bg-[#eee8de]" />
        ) : rows.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-[#d7cdbd] bg-white p-10 text-center">
            <Home className="mx-auto size-8 text-[#b85e15]" aria-hidden />
            <h2 className="mt-4 text-lg font-semibold">{t("tenant.emptyTitle")}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {t("tenant.emptyDescription")}
            </p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              <Search className="size-4" aria-hidden /> {t("tenant.findRoom")}
            </Link>
          </section>
        ) : (
          <ul className="mt-8 space-y-4">
            {rows.map((row) => (
              <TenantRentalCard key={row.id} rental={row} />
            ))}
          </ul>
        )}
        <RentedRoomReviews enabled={isHydrated && isAuthenticated} />
      </div>
      <PublicSiteFooter />
    </main>
  );
}

function TenantRentalCard({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const done = rental.steps.filter((step) => step.state === "done").length;
  const current = rental.steps.find((step) => step.key === rental.current_step);
  const yourTurn = current?.state === "current";
  return (
    <li className="rounded-2xl border border-[#e8e2d8] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            {t(`request.types.${rental.request_type}`)}
          </p>
          <h2 className="mt-1 text-lg font-semibold">
            {rental.room?.name ?? "—"} · {rental.property.name}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{rental.property.address}</p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold",
            rental.status === "COMPLETED"
              ? "bg-emerald-50 text-emerald-700"
              : rental.status === "CLOSED"
                ? "bg-rose-50 text-rose-700"
                : yourTurn
                  ? "bg-[#fff1e5] text-[#b85e15]"
                  : "bg-slate-100 text-slate-600",
          )}
        >
          {rental.status === "IN_PROGRESS"
            ? yourTurn
              ? t("tenant.yourTurn")
              : t("tenant.waitingOwner")
            : t(`badge.${rental.status}`)}
        </span>
      </div>
      <div className="mt-4 flex gap-1" aria-hidden>
        {rental.steps.map((step) => (
          <span
            key={step.key}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              step.state === "done" && "bg-[#123b70]",
              step.state === "current" && "bg-[#b85e15]",
              step.state === "waiting" && "bg-amber-400",
              (step.state === "upcoming" || step.state === "soon") && "bg-slate-200",
            )}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">
          {current
            ? t("tenant.currentStep", { step: t(`steps.${current.key}.label`) })
            : t("progress", {
                done,
                total: rental.steps.filter((step) => step.state !== "soon").length,
              })}
          <span className="text-slate-400"> · {fmt.date(rental.created_at)}</span>
        </span>
        <Link
          href={`/account/rentals/${rental.id}`}
          data-rumi="rental-open"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#123b70] px-4 py-2 font-semibold text-white hover:bg-[#0d2f5b]"
        >
          {yourTurn ? t("tenant.continue") : t("openProcess")}{" "}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </li>
  );
}
