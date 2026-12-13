"use client";

import { useEffect } from "react";
import { ArrowLeft, CalendarDays, FileSignature, FileText, MapPin } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { useAuthStore } from "@/lib/stores";
import {
  contractFileUrl,
  getContractTimeline,
  reviewContract,
  type ContractRecord,
  type ContractStatus,
} from "@/lib/api/contracts";
import { useContracts } from "@/lib/api/contracts";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import { Link, useRouter } from "@/i18n/navigation";

function ContractCard({
  contract,
  onReview,
  reviewing,
}: {
  contract: ContractRecord;
  onReview: (decision: "ACKNOWLEDGE" | "DECLINE", version: number) => void;
  reviewing: boolean;
}) {
  const t = useTranslations("account.contracts");
  const fmt = useFormat();
  // B-10 F4: ACK is recorded as a SIGNER_REVIEWED event on the contract
  // timeline, so the card must read the timeline (per current version) to
  // reflect "already reviewed" after a reload — contract.status alone still
  // says PENDING_SIGNATURE.
  const reviewedQuery = useQuery({
    queryKey: ["contract-timeline", contract.id],
    enabled:
      contract.status === "PENDING_SIGNATURE" &&
      contract.signature_method !== "IN_APP_SIGNATURE",
    queryFn: () => getContractTimeline(contract.id),
    staleTime: 15_000,
  });
  const hasReviewedCurrentVersion =
    contract.status === "PENDING_SIGNATURE" &&
    (reviewedQuery.data?.data ?? []).some(
      (event) =>
        event.event_type === "SIGNER_REVIEWED" && event.contract_version === contract.version,
    );

  // Date-only values keep their calendar date via fmt.date; invalid/empty
  // values fall back to the em dash like the original helper did.
  const formatContractDate = (value: string | null | undefined) => {
    if (!value) return "—";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return fmt.date(value);
  };

  // Raw API enums stay as data; labels resolve through the catalog at render.
  const roomStatusKey = (status: string) =>
    ({
      VACANT: "roomStatus.VACANT",
      RESERVED: "roomStatus.RESERVED",
      OCCUPIED: "roomStatus.OCCUPIED",
      MAINTENANCE: "roomStatus.MAINTENANCE",
    })[status] ?? "roomStatusUnknown";

  const propertyTypeKey = (type: string) =>
    ({
      HOUSE: "propertyType.HOUSE",
      MINI_APARTMENT: "propertyType.MINI_APARTMENT",
      DORM: "propertyType.DORM",
      OTHER: "propertyType.OTHER",
    })[type] ?? "propertyType.OTHER";

  return (
    <article
      id={`contract-${contract.id}`}
      className="scroll-mt-6 rounded-2xl border border-[#e8e2d8] bg-white p-5 target:border-[#123b70] target:ring-2 target:ring-[#123b70]/15 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#b85e15]">
            {contract.contract_number}
          </p>
          <h2 className="mt-2 text-lg font-semibold">{t("cardTitle")}</h2>
        </div>
        <span className="rounded-full bg-[#f3eee5] px-3 py-1.5 text-xs font-semibold text-slate-700">
          {t(`status.${contract.status}`)}
        </span>
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">{t("rentMonthly")}</dt>
          <dd className="mt-1 font-semibold">{fmt.vnd(contract.monthly_rent)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("startDate")}</dt>
          <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
            <CalendarDays className="size-4 text-slate-400" />
            {formatContractDate(contract.start_date)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("room")}</dt>
          <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
            <MapPin className="size-4 text-slate-400" />
            {contract.room_summary?.name ?? t("roomUpdating")}
          </dd>
        </div>
      </dl>
      {contract.terms_snapshot && (
        <section className="mt-6 rounded-xl border border-[#eee5d5] bg-[#fcfaf5] p-4 sm:p-5">
          <h3 className="font-semibold">
            {contract.status === "PENDING_SIGNATURE"
              ? t("termsPendingTitle")
              : t("termsSavedTitle")}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {contract.status === "PENDING_SIGNATURE"
              ? contract.signature_method === "IN_APP_SIGNATURE"
                ? t("termsPendingInAppDescription")
                : t("termsPendingDescription")
              : contract.status === "TERMINATED"
                ? t("termsTerminatedDescription")
                : t("termsSavedDescription")}
          </p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p>
              <span className="text-slate-500">{t("rentLabel")}</span>{" "}
              <strong>
                {fmt.vnd(
                  String(contract.terms_snapshot.monthly_rent ?? contract.monthly_rent),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">{t("depositLabel")}</span>{" "}
              <strong>
                {fmt.vnd(
                  String(contract.terms_snapshot.deposit_amount ?? contract.deposit_amount),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">{t("startDateLabel")}</span>{" "}
              <strong>
                {formatContractDate(
                  String(contract.terms_snapshot.start_date ?? contract.start_date),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">{t("paymentDayLabel")}</span>{" "}
              <strong>
                {t("paymentDayValue", {
                  day: String(contract.terms_snapshot.payment_day ?? contract.payment_day),
                })}
              </strong>
            </p>
            {contract.signature_method === "EXTERNAL_ESIGN" && (
              <p className="sm:col-span-2">
                <span className="text-slate-500">{t("signingMethodLabel")}</span>{" "}
                <strong>{contract.signing_provider ?? t("externalSigningProvider")}</strong>.{" "}
                {t("externalSigningNote")}
              </p>
            )}
          </div>
          {contract.draft_file_id && (
            <a
              href={contractFileUrl(contract.draft_file_id)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              <FileText className="size-4" />
              {t("downloadDraft")}
            </a>
          )}
          {contract.status === "PENDING_SIGNATURE" &&
          contract.signature_method === "IN_APP_SIGNATURE" ? (
            <Link
              href={`/account/contracts/${contract.id}/sign`}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#c0262d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#a51f25]"
            >
              <FileSignature className="size-4" /> {t("signCta")}
            </Link>
          ) : contract.status === "PENDING_SIGNATURE" ? (
            hasReviewedCurrentVersion ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <p className="rounded-full bg-[#eef6ee] px-3 py-1.5 text-xs font-semibold text-[#2f6b3a]">
                  {t("reviewedBadge", { version: contract.version })}
                </p>
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => onReview("DECLINE", contract.version)}
                  className="min-h-10 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-60"
                >
                  {t("declineVersion")}
                </button>
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => onReview("ACKNOWLEDGE", contract.version)}
                  className="min-h-10 rounded-full bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2f5b] disabled:opacity-60"
                >
                  {t("acknowledgeTerms")}
                </button>
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => onReview("DECLINE", contract.version)}
                  className="min-h-10 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-60"
                >
                  {t("declineVersion")}
                </button>
              </div>
            )
          ) : null}
        </section>
      )}
      {contract.signed_file_id && (
        <a
          href={contractFileUrl(contract.signed_file_id)}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
        >
          <FileText className="size-4" /> {t("downloadSigned")}
        </a>
      )}
      <Link
        href={`/print/contracts/${contract.id}`}
        target="_blank"
        className="mt-5 ml-4 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
      >
        <FileText className="size-4" /> {t("viewDocument")}
      </Link>
      {contract.room_summary ? (
        <section className="mt-5 rounded-xl border border-[#dbe6f5] bg-[#f5f8fc] p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-[#123b70]">
              {contract.status === "ACTIVE"
                ? t("roomSectionActiveTitle")
                : t("roomSectionTitle")}
            </h3>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#123b70]">
              {t(roomStatusKey(contract.room_summary.status))}
            </span>
          </div>
          <p className="mt-2 text-base font-semibold text-slate-900">
            {contract.room_summary.name}
          </p>
          <p className="mt-1 text-slate-600">
            {contract.property_summary
              ? t("propertyLine", {
                  type: t(propertyTypeKey(contract.property_summary.property_type)),
                  name: contract.property_summary.name,
                })
              : t("propertyUpdating")}
            {contract.property_summary
              ? ` · ${[
                  contract.property_summary.address_line,
                  contract.property_summary.ward,
                  contract.property_summary.district,
                  contract.property_summary.city,
                ]
                  .filter(Boolean)
                  .join(", ")}`
              : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-slate-700">
            <span>{t("area", { area: contract.room_summary.area_m2 ?? "—" })}</span>
            <span>
              {t("floor", { floor: contract.room_summary.floor ?? t("groundFloor") })}
            </span>
            <span>{t("capacity", { capacity: contract.room_summary.capacity })}</span>
            <span>
              {t("roomPrice", { price: fmt.vnd(contract.room_summary.monthly_rent) })}
            </span>
          </div>
        </section>
      ) : null}
      {contract.termination_reason && (
        <p className="mt-4 text-sm text-slate-600">
          <span className="font-medium">{t("terminationReasonLabel")}</span>{" "}
          {contract.termination_reason}
        </p>
      )}
    </article>
  );
}

export default function MyContractsPage() {
  const t = useTranslations("account.contracts");
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const contracts = useContracts({ page: 1, pageSize: 50 }, isHydrated && isAuthenticated);
  const reviewMutation = useMutation({
    mutationFn: ({
      id,
      decision,
      version,
    }: {
      id: string;
      decision: "ACKNOWLEDGE" | "DECLINE";
      version: number;
    }) => reviewContract(id, { decision, version }),
    onSuccess: async (_response, variables) => {
      toast.success(variables.decision === "ACKNOWLEDGE" ? t("ackToast") : t("declineToast"));
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
      await queryClient.invalidateQueries({ queryKey: ["contract-timeline"] });
    },
    onError: (error: unknown) =>
      toast.apiError(error, "Không thể cập nhật trạng thái xem xét hợp đồng"),
  });

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/contracts")}`);
  }, [isAuthenticated, isHydrated, router]);

  const rows = contracts.data?.data?.rows ?? [];

  useEffect(() => {
    if (!rows.length || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }, [rows.length]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> {t("backToAccount")}
        </Link>
        <p className="mt-9 text-sm font-semibold tracking-wide text-[#b85e15]">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{t("subtitle")}</p>

        {contracts.isLoading ? (
          <div
            className="mt-8 h-40 animate-pulse rounded-2xl bg-[#eee8de]"
            aria-label={t("loadingAriaLabel")}
          />
        ) : contracts.isError ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-[#efd5ce] bg-white p-6 text-sm text-[#9b3f31]"
          >
            {t("loadError")}
          </div>
        ) : rows.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-[#d7cdbd] bg-white p-8 text-center">
            <FileText className="mx-auto size-8 text-[#b85e15]" />
            <h2 className="mt-4 text-lg font-semibold">{t("emptyTitle")}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {t("emptyDescription")}
            </p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              {t("continueBrowsing")}
            </Link>
          </section>
        ) : (
          <div className="mt-8 space-y-4">
            {rows.map((contract) => (
              <ContractCard
                key={contract.id}
                contract={contract}
                reviewing={reviewMutation.isPending}
                onReview={(decision, version) =>
                  reviewMutation.mutate({ id: contract.id, decision, version })
                }
              />
            ))}
          </div>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
