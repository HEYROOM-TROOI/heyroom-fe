"use client";

import { use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  CheckCircle2,
  FileSignature,
  KeyRound,
  Printer,
  UserRoundCheck,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { RentalWorkspace } from "@/components/rentals/RentalWorkspace";
import { MoveInPayment } from "@/components/payments/MoveInPayment";
import { Link, useRouter } from "@/i18n/navigation";
import { useRental, type RentalProcess, type RentalStepKey } from "@/lib/api/rentals";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES } from "@/lib/types/user";

/** Tenant view of one rental: same checkpoint line as the owner, tenant-side actions only. */
export default function TenantRentalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("contracts.rentals");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const query = useRental(id, isHydrated && isAuthenticated);
  const rental = query.data?.data;
  // A picked step stays selected until the process moves to another checkpoint.
  const [picked, setPicked] = useState<{ key: RentalStepKey; at: string | null } | null>(null);
  const currentStep = rental?.current_step ?? null;
  const active =
    (picked && picked.at === currentStep ? picked.key : null) ?? currentStep ?? "MOVE_IN";

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent(`/account/rentals/${id}`)}`);
  }, [id, isAuthenticated, isHydrated, router]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto w-full max-w-[1360px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <Link
          href="/account/rentals"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> {t("tenant.backToList")}
        </Link>
        {query.isLoading || !isHydrated ? (
          <div className="mt-8 h-96 animate-pulse rounded-2xl bg-[#eee8de]" />
        ) : !rental ? (
          <p className="mt-8 rounded-2xl border border-rose-200 bg-white p-8 text-center text-rose-700">
            {t("loadError")}
          </p>
        ) : (
          <div className="mt-5">
            <RentalWorkspace
              rental={rental}
              title={`${rental.room?.name ?? "—"} · ${rental.property.name}`}
              meta={
                rental.owner?.name ? (
                  <>
                    {t("tenant.owner")}{" "}
                    <strong className="font-semibold text-slate-800">
                      {rental.owner.name}
                    </strong>
                  </>
                ) : null
              }
              badge={<TenantBadge rental={rental} />}
              selected={active}
              onSelect={(key) => setPicked({ key, at: currentStep })}
              stickyTopClass="lg:top-24"
              banner={
                rental.status === "CLOSED" ? (
                  <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                    {t("tenant.closed")}
                    {rental.owner_note
                      ? ` ${t("tenant.ownerNote", { note: rental.owner_note })}`
                      : ""}
                  </p>
                ) : null
              }
            >
              <section
                key={active}
                className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border border-[#e8e2d8] bg-white p-5 shadow-sm duration-300 motion-reduce:animate-none sm:p-7"
              >
                <h2 className="border-b border-slate-100 pb-4 text-lg font-semibold">
                  {t(`steps.${active}.label`)}
                </h2>
                <div data-rumi="rental-now" className="mt-4">
                  <TenantPanel rental={rental} step={active} />
                </div>
              </section>
            </RentalWorkspace>
          </div>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}

function TenantBadge({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const yourTurn = rental.steps.some((step) => step.state === "current");
  const tone =
    rental.status === "COMPLETED"
      ? "bg-emerald-50 text-emerald-700"
      : rental.status === "CLOSED"
        ? "bg-rose-50 text-rose-700"
        : yourTurn
          ? "bg-[#fff1e5] text-[#b85e15]"
          : "bg-amber-50 text-amber-800";
  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${tone}`}>
      {rental.status === "IN_PROGRESS"
        ? yourTurn
          ? t("tenant.yourTurn")
          : t("tenant.waitingOwner")
        : t(`badge.${rental.status}`)}
    </span>
  );
}

function TenantPanel({ rental, step }: { rental: RentalProcess; step: RentalStepKey }) {
  const t = useTranslations("contracts.rentals");
  const tf = useTranslations("account.legal.fields");
  const fmt = useFormat();
  const state = rental.steps.find((item) => item.key === step)!.state;
  const legalHref = `/account/legal?returnTo=${encodeURIComponent(`/account/rentals/${rental.id}`)}`;
  const text = (key: string) => <p className="text-sm leading-6 text-slate-600">{key}</p>;

  if (state === "upcoming") return text(t("tenant.upcoming"));

  switch (step) {
    case "PAYMENT":
      return state === "done" && !rental.move_in_bill ? (
        text(t("tenant.payment.done"))
      ) : (
        <MoveInPayment rental={rental} viewer="tenant" />
      );
    case "REQUEST":
      return (
        <div className="space-y-2 text-sm text-slate-700">
          <p>{state === "done" ? t("tenant.request.done") : t("tenant.request.waiting")}</p>
          {rental.preferred_at && (
            <p>
              {t("request.preferredAt")}: <strong>{fmt.dateTime(rental.preferred_at)}</strong>
            </p>
          )}
          {rental.owner_note && <p>{t("tenant.ownerNote", { note: rental.owner_note })}</p>}
        </div>
      );
    case "PROFILE":
    case "LESSEE_SIGN": {
      const needsLegal = !rental.tenant.legal_complete;
      if (step === "PROFILE" && state !== "done") return text(t("tenant.profile.waiting"));
      if (step === "LESSEE_SIGN" && state === "done")
        return text(
          t("tenant.sign.done", {
            time: rental.contract?.signed_at ? fmt.dateTime(rental.contract.signed_at) : "",
          }),
        );
      return (
        <div className="space-y-4">
          {needsLegal ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">{t("tenant.legal.title")}</p>
              <p className="mt-1">
                {t("tenant.legal.missing", {
                  fields: rental.tenant.legal_missing.map((field) => tf(field)).join(", "),
                })}
              </p>
              <Link
                href={legalHref}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#123b70] px-4 py-2 font-semibold text-white hover:bg-[#0d2f5b]"
              >
                <UserRoundCheck className="size-4" aria-hidden /> {t("tenant.legal.cta")}
              </Link>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="size-4" aria-hidden /> {t("tenant.legal.complete")}
              <Link
                href={legalHref}
                className="font-semibold text-[#123b70] underline-offset-2 hover:underline"
              >
                {t("tenant.legal.review")}
              </Link>
            </p>
          )}
          {step === "LESSEE_SIGN" && rental.contract && (
            <Link
              href={`/account/contracts/${rental.contract.id}/sign?returnTo=${encodeURIComponent(`/account/rentals/${rental.id}`)}`}
              aria-disabled={needsLegal}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white ${needsLegal ? "pointer-events-none bg-slate-300" : "bg-[#c0262d] hover:bg-[#a51f25]"}`}
            >
              <FileSignature className="size-4" aria-hidden /> {t("tenant.sign.cta")}
            </Link>
          )}
          {step === "PROFILE" && text(t("tenant.profile.done"))}
        </div>
      );
    }
    case "TERMS":
    case "LESSOR_SIGN":
      return state === "done" && rental.contract && rental.contract.status !== "DRAFT"
        ? text(t("tenant.terms.done"))
        : text(t("tenant.terms.waiting"));
    case "MOVE_IN":
      return state === "done" ? (
        <div className="space-y-3">
          {text(
            rental.contract && ["ENDED", "TERMINATED"].includes(rental.contract.status)
              ? t("tenant.moveIn.ended")
              : t("tenant.moveIn.done"),
          )}
          <div className="flex flex-wrap gap-3">
            <Link
              href={ROLE_DASHBOARD_ROUTES.tenant}
              className="inline-flex items-center gap-2 rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              <KeyRound className="size-4" aria-hidden /> {t("tenant.moveIn.workspace")}
            </Link>
            {rental.contract && (
              <Link
                href={`/print/contracts/${rental.contract.id}`}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                <Printer className="size-4" aria-hidden /> {t("previewContract")}
              </Link>
            )}
          </div>
        </div>
      ) : (
        text(
          t("tenant.moveIn.waiting", {
            date: rental.contract ? fmt.date(rental.contract.start_date) : "",
          }),
        )
      );
    default:
      return null;
  }
}
