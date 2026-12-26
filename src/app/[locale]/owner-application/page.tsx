"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  FileSignature,
  PencilLine,
  ScrollText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";
import { SignatureCapture } from "@/components/contracts/SignatureCapture";
import { RentalStepper } from "@/components/rentals/RentalStepper";
import { MyRefunds } from "@/components/payments/MyRefunds";
import { PlatformPayPanel } from "@/components/payments/PlatformPayPanel";
import { VoucherField, useVoucherPrice } from "@/components/payments/VoucherField";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import type { UserPublic } from "@/api/models/userPublic";
import { getAccountProfile } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { useFormat } from "@/lib/i18n/use-format";
import { Link, useRouter } from "@/i18n/navigation";
import type { RentalStepState } from "@/lib/api/rentals";
import {
  ONBOARDING_QUERY_KEY,
  checkOnboardingPayment,
  getMyOwnerApplication,
  getServiceAgreement,
  saveOwnerApplication,
  signServiceAgreement,
  withdrawOwnerApplication,
  type OwnerOnboardingState,
} from "@/lib/api/owner-applications";

type StepKey = "LEGAL" | "PLAN" | "SIGN" | "REVIEW" | "PAY";
const SELF = "/owner-application";

/** Step states derive from the server; nothing is kept in the browser. */
function stepsOf(state: OwnerOnboardingState): { key: StepKey; state: RentalStepState }[] {
  const app = state.application;
  const live =
    app && ["DRAFT", "NEEDS_CHANGES", "PENDING", "APPROVED"].includes(app.status) ? app : null;
  const signed =
    state.agreement && ["SIGNED_BY_OWNER", "EXECUTED"].includes(state.agreement.status);
  // Sent back by HeyRoom: the old agreement is gone until the plan step draws a new one.
  const drafted = live && state.agreement?.status === "PENDING_OWNER";
  const approved = live?.status === "APPROVED";
  const free = live !== null && Number(live.amount ?? 0) === 0;
  const legal = state.legal.complete;
  return [
    { key: "LEGAL", state: legal ? "done" : "current" },
    {
      key: "PLAN",
      state: drafted || (live && signed) ? "done" : legal ? "current" : "upcoming",
    },
    {
      key: "SIGN",
      state: live && signed ? "done" : drafted ? "current" : "upcoming",
    },
    {
      key: "REVIEW",
      state:
        live?.status === "APPROVED"
          ? "done"
          : live?.status === "PENDING"
            ? "waiting"
            : "upcoming",
    },
    // The free plan ends at approval.
    ...(free
      ? []
      : [
          {
            key: "PAY" as const,
            state: (state.payment?.status === "PAID"
              ? "done"
              : approved
                ? "current"
                : "upcoming") as RentalStepState,
          },
        ]),
  ];
}

export default function OwnerApplicationPage() {
  const router = useRouter();
  const t = useTranslations("public.ownerApplication");
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const queryClient = useQueryClient();
  const ownerEnabled = user?.dashboardCapabilities?.includes("owner") ?? false;

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent(SELF)}`);
  }, [isAuthenticated, isHydrated, router]);

  const query = useQuery({
    queryKey: ONBOARDING_QUERY_KEY,
    queryFn: getMyOwnerApplication,
    enabled: isHydrated && isAuthenticated,
    // Coming back from Thông tin pháp lý must show the new state, not the cached one.
    refetchOnMount: "always",
    // While money is on its way the server reads HeyRoom's transfers; poll so the page settles by itself.
    refetchInterval: (q) => {
      const data = q.state.data?.data;
      return data?.payment?.status === "PENDING"
        ? 10_000
        : data?.application?.status === "PENDING"
          ? 30_000
          : false;
    },
  });
  const state = query.data?.data ?? null;
  const steps = useMemo(() => (state ? stepsOf(state) : []), [state]);
  const active =
    steps.find((step) => step.state === "current" || step.state === "waiting")?.key ??
    (steps.at(-1)?.key as StepKey | undefined);
  const [picked, setPicked] = useState<StepKey | null>(null);
  const selected =
    picked && steps.some((step) => step.key === picked && step.state !== "upcoming")
      ? picked
      : active;
  const setState = (next?: OwnerOnboardingState | null) => {
    if (next) queryClient.setQueryData(ONBOARDING_QUERY_KEY, { success: true, data: next });
    setPicked(null);
  };

  // Approval adds the owner role: refresh the session so the dashboard link works right away.
  const approved = state?.application?.status === "APPROVED";
  useEffect(() => {
    if (!approved || ownerEnabled) return;
    void getAccountProfile().then((response) => {
      if (response.data)
        useAuthStore.getState().setAuth(mapPublicUser(response.data as unknown as UserPublic));
    });
  }, [approved, ownerEnabled]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" />
          {t("backToAccount")}
        </Link>
        <p className="mt-6 text-xs font-bold tracking-[.18em] text-[#a44e13]">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl leading-7 text-slate-600">{t("intro")}</p>

        <div className="mt-6 empty:hidden">
          {/* A status change is when money may start being owed: load again. */}
          <MyRefunds key={`${state?.application?.status}-${state?.payment?.status}`} />
        </div>

        {query.isLoading || !state ? (
          <div className="mt-8 h-40 animate-pulse rounded-3xl bg-slate-100" />
        ) : ownerEnabled && !approved ? (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <CheckCircle2 className="size-5 text-emerald-700" />
            <p className="mt-3 font-semibold text-emerald-900">{t("alreadyOwner")}</p>
            <Link href="/owner/dashboard" className="mt-4 inline-flex">
              <Button>{t("goOwnerDashboard")}</Button>
            </Link>
          </div>
        ) : (
          <>
            <HeyRoomNote state={state} />
            <div className="mt-8">
              <RentalStepper<StepKey>
                steps={steps}
                selected={selected}
                onSelect={(key) => setPicked(key)}
                label={(key) => t(`steps.${key}`)}
              />
            </div>
            <section
              key={selected}
              className="animate-in fade-in slide-in-from-bottom-2 mt-8 rounded-3xl border border-[#e8e2d8] bg-white p-5 shadow-sm duration-300 motion-reduce:animate-none sm:p-8"
            >
              {selected === "LEGAL" && <LegalStep state={state} />}
              {selected === "PLAN" && <PlanStep state={state} onSaved={setState} />}
              {selected === "SIGN" && (
                <SignStep
                  state={state}
                  onSigned={setState}
                  onChangePlan={() => setPicked("PLAN")}
                />
              )}
              {selected === "PAY" && <PayStep state={state} onChecked={setState} />}
              {selected === "REVIEW" && (
                <div data-rumi="apply-review">
                  <ReviewStep state={state} />
                </div>
              )}
            </section>
            {state.application &&
              ["DRAFT", "NEEDS_CHANGES", "PENDING"].includes(state.application.status) && (
                <WithdrawButton onDone={setState} />
              )}
          </>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}

function StepHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof ShieldCheck;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="flex items-start gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f8eee2] text-[#a44e13]">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {subtitle && (
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">{subtitle}</p>
        )}
      </div>
    </header>
  );
}

/** What HeyRoom wrote when it sent the application back or turned it down. */
function HeyRoomNote({ state }: { state: OwnerOnboardingState }) {
  const t = useTranslations("public.ownerApplication.review");
  const app = state.application;
  if (!app || !["NEEDS_CHANGES", "REJECTED"].includes(app.status)) return null;
  const changes = app.status === "NEEDS_CHANGES";
  return (
    <section
      role="status"
      className={cn(
        "mt-8 flex items-start gap-4 rounded-2xl border p-5",
        changes ? "border-amber-200 bg-amber-50" : "border-rose-200 bg-rose-50",
      )}
    >
      {changes ? (
        <PencilLine className="mt-1 size-5 shrink-0 text-amber-700" aria-hidden />
      ) : (
        <XCircle className="mt-1 size-5 shrink-0 text-rose-700" aria-hidden />
      )}
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-slate-900">
          {changes ? t("changesTitle") : t("rejectedTitle")}
        </h2>
        <p className="mt-1 leading-7 whitespace-pre-line text-slate-800">{app.review_note}</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {changes ? t("changesHow") : t("rejectedHow")}
        </p>
        {changes && (
          <Link
            href={`/account/legal?returnTo=${encodeURIComponent(SELF)}`}
            className="mt-2 inline-block text-sm font-semibold text-[#123b70] underline underline-offset-4"
          >
            {t("editLegal")}
          </Link>
        )}
      </div>
    </section>
  );
}

function LegalStep({ state }: { state: OwnerOnboardingState }) {
  const t = useTranslations("public.ownerApplication.legal");
  const tf = useTranslations("account.legal.fields");
  const done = state.legal.complete;
  return (
    <div>
      <StepHeader
        icon={ShieldCheck}
        title={t("title")}
        subtitle={done ? t("doneBody") : t("missingBody")}
      />
      {!done && state.legal.missing_fields.length > 0 && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {t("missingList", {
            fields: state.legal.missing_fields.map((field) => tf(field as never)).join(", "),
          })}
        </p>
      )}
      <Link
        href={`/account/legal?returnTo=${encodeURIComponent(SELF)}`}
        data-rumi="apply-legal"
        className="mt-5 inline-flex"
      >
        <Button variant={done ? "outline" : "primary"} className="rounded-full">
          {done ? t("review") : t("cta")}
        </Button>
      </Link>
    </div>
  );
}

function PlanStep({
  state,
  onSaved,
}: {
  state: OwnerOnboardingState;
  onSaved: (next?: OwnerOnboardingState | null) => void;
}) {
  const t = useTranslations("public.ownerApplication.plan");
  const tv = useTranslations("promotions.field");
  const fmt = useFormat();
  const user = useAuthStore((s) => s.user);
  const app =
    state.application && !["REJECTED", "WITHDRAWN"].includes(state.application.status)
      ? state.application
      : null;
  // The homepage links here with ?voucher=CODE and the pricing page with ?plan=CODE&period=N;
  // a saved draft keeps what it was priced with.
  const searchParams = useSearchParams();
  const linkedVoucher = searchParams.get("voucher")?.trim().toUpperCase() ?? "";
  const wantedPlan = searchParams.get("plan");
  const wantedPeriod = Number(searchParams.get("period"));
  // Codes only work on paid plans, so a visitor arriving with one starts on the first of those.
  const [planCode, setPlanCode] = useState(
    app?.plan_code ??
      (wantedPlan && state.plans.some((item) => item.code === wantedPlan)
        ? wantedPlan
        : null) ??
      (linkedVoucher ? state.plans.find((item) => item.monthly_price > 0)?.code : null) ??
      "FREE",
  );
  const [period, setPeriod] = useState(
    app?.period_months ?? ([1, 6, 12].includes(wantedPeriod) ? wantedPeriod : 12),
  );
  const [phone, setPhone] = useState(app?.contact_phone ?? user?.phone ?? "");
  const [city, setCity] = useState(app?.city ?? "");
  const [propertyCount, setPropertyCount] = useState(
    app?.property_count ? String(app.property_count) : "",
  );
  const [message, setMessage] = useState(app?.message ?? "");
  const [voucherCode, setVoucherCode] = useState(app?.voucher_code ?? linkedVoucher);
  const plan = state.plans.find((item) => item.code === planCode);
  const paid = (plan?.monthly_price ?? 0) > 0;
  const price = (code: string) =>
    state.plans
      .find((item) => item.code === code)
      ?.prices?.find((item) => item.period_months === period)?.amount ?? 0;
  const locked = app?.status === "PENDING" || app?.status === "APPROVED";
  // A fee paid before approval (the earlier order of steps) stays with its plan.
  const planLocked = locked || state.payment?.status === "PAID";
  const voucher = useVoucherPrice({
    code: voucherCode,
    planCode,
    periodMonths: period,
    purpose: "ONBOARDING",
    enabled: paid && !planLocked,
  });
  const save = useMutation({
    mutationFn: () =>
      saveOwnerApplication({
        plan_code: planCode,
        period_months: paid ? period : null,
        voucher_code: voucher.price?.code ?? null,
        contact_phone: phone.trim(),
        city: city.trim() || null,
        property_count: propertyCount ? Number(propertyCount) : null,
        message: message.trim() || null,
      }),
    onSuccess: (response) => onSaved(response.data),
    onError: (error) => toast.apiError(error, t("saveError")),
  });
  const periodLabel = (count: number) => t("months", { count });

  return (
    <div>
      <StepHeader icon={ScrollText} title={t("title")} subtitle={t("subtitle")} />
      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="radiogroup"
        aria-label={t("period")}
      >
        <span className="mr-1 text-sm font-medium text-slate-600">{t("period")}</span>
        {[1, 6, 12].map((count) => (
          <button
            key={count}
            type="button"
            role="radio"
            aria-checked={period === count}
            disabled={planLocked}
            onClick={() => setPeriod(count)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              period === count
                ? "border-[#123b70] bg-[#123b70] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-[#123b70]/40",
            )}
          >
            {periodLabel(count)}
            {count > 1 && (
              <span
                className={cn(
                  "ml-2 text-xs",
                  period === count ? "text-white/80" : "text-emerald-700",
                )}
              >
                {t("discount", { percent: count === 6 ? 10 : 20 })}
              </span>
            )}
          </button>
        ))}
      </div>
      <div
        data-rumi="apply-plan"
        className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        role="radiogroup"
        aria-label={t("title")}
      >
        {state.plans.map((item) => {
          const chosen = item.code === planCode;
          const free = item.monthly_price === 0;
          return (
            <button
              key={item.code}
              type="button"
              role="radio"
              aria-checked={chosen}
              disabled={planLocked}
              onClick={() => setPlanCode(item.code)}
              className={cn(
                "group relative flex flex-col rounded-2xl border bg-white p-5 text-left transition-all",
                chosen
                  ? "border-[#123b70] shadow-md ring-2 ring-[#123b70]/15"
                  : "border-slate-200 hover:-translate-y-0.5 hover:border-[#123b70]/40 hover:shadow-sm",
              )}
            >
              <span className="flex items-center justify-between">
                <span className="text-base font-semibold text-slate-900">{item.name}</span>
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full border",
                    chosen ? "border-[#123b70] bg-[#123b70] text-white" : "border-slate-300",
                  )}
                >
                  {chosen && <Check className="size-3.5" aria-hidden />}
                </span>
              </span>
              <span className="mt-1 text-sm text-[#a44e13]">
                {t("upTo", { count: item.room_limit })}
              </span>
              <span className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                {free ? t("free") : fmt.vnd(item.monthly_price)}
                {!free && (
                  <span className="text-sm font-medium text-slate-500">{t("perMonth")}</span>
                )}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {free
                  ? t("freeTotal")
                  : t("total", {
                      amount: fmt.vnd(price(item.code)),
                      period: periodLabel(period),
                    })}
              </span>
              <ul className="mt-4 space-y-1.5 border-t pt-3 text-sm text-slate-600">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {paid && !planLocked && (
        <div className="mt-5 space-y-3">
          <VoucherField code={voucherCode} onCodeChange={setVoucherCode} {...voucher} />
          <dl className="flex flex-wrap items-baseline justify-end gap-x-6 gap-y-1 text-sm text-slate-600">
            {voucher.price && (
              <>
                <div className="flex gap-2">
                  <dt>{tv("listAmount")}</dt>
                  <dd className="line-through">{fmt.vnd(voucher.price.list_amount)}</dd>
                </div>
                <div className="flex gap-2 text-emerald-800">
                  <dt>{tv("discount")}</dt>
                  <dd>-{fmt.vnd(voucher.price.discount_amount)}</dd>
                </div>
              </>
            )}
            <div className="flex items-baseline gap-2 font-semibold text-slate-900">
              <dt>{tv("total")}</dt>
              <dd className="text-xl">{fmt.vnd(voucher.price?.amount ?? price(planCode))}</dd>
            </div>
          </dl>
        </div>
      )}

      <h3 className="mt-8 text-base font-semibold">{t("contactTitle")}</h3>
      <form
        className="mt-3 grid gap-4 sm:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div data-rumi="apply-phone">
          <Input
            label={t("phoneLabel")}
            type="tel"
            required
            minLength={8}
            maxLength={25}
            value={phone}
            disabled={locked}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <Input
          label={t("cityLabel")}
          value={city}
          maxLength={100}
          disabled={locked}
          placeholder={t("cityPlaceholder")}
          onChange={(event) => setCity(event.target.value)}
        />
        <Input
          label={t("propertyCountLabel")}
          type="number"
          min={1}
          max={10000}
          value={propertyCount}
          disabled={locked}
          placeholder={t("propertyCountPlaceholder")}
          onChange={(event) => setPropertyCount(event.target.value)}
        />
        <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-3">
          {t("messageLabel")}
          <Textarea
            rows={3}
            maxLength={3000}
            value={message}
            disabled={locked}
            placeholder={t("messagePlaceholder")}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        {!locked && (
          <div className="flex justify-end sm:col-span-3">
            <Button
              type="submit"
              data-rumi="apply-save"
              className="rounded-full"
              loading={save.isPending}
              disabled={
                !state.legal.complete ||
                phone.trim().length < 8 ||
                (paid && !planLocked && (voucher.loading || voucher.error !== null))
              }
            >
              {save.isPending ? t("saving") : t("submit")}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}

function SignStep({
  state,
  onSigned,
  onChangePlan,
}: {
  state: OwnerOnboardingState;
  onSigned: (next?: OwnerOnboardingState | null) => void;
  onChangePlan: () => void;
}) {
  const t = useTranslations("public.ownerApplication.sign");
  const tPlan = useTranslations("public.ownerApplication.plan");
  const fmt = useFormat();
  const [open, setOpen] = useState(false);
  const doc = useQuery({
    queryKey: [
      "/api/v1/owner-applications/me/agreement",
      state.agreement?.id,
      state.agreement?.status,
    ],
    queryFn: () => getServiceAgreement(),
    enabled: Boolean(state.agreement),
  });
  const sign = useMutation({
    mutationFn: (image?: string) =>
      signServiceAgreement({
        document_sha256: doc.data!.data!.document_sha256,
        consent: true,
        ...(image ? { signature_image: image } : {}),
      }),
    onSuccess: (response) => {
      toast.success(t("signedToast"));
      setOpen(false);
      onSigned(response.data);
    },
    onError: (error) => toast.apiError(error, t("signError")),
  });
  const agreement = state.agreement;
  const document = doc.data?.data;
  const awaiting = agreement?.status === "PENDING_OWNER";
  const plan = agreement?.plan;
  return (
    <div>
      <StepHeader icon={FileSignature} title={t("title")} subtitle={t("subtitle")} />
      {plan && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
          <span className="font-medium text-slate-800">
            {t("summary", {
              plan: plan.name,
              rooms: plan.room_limit,
              period: plan.period_months
                ? tPlan("months", { count: plan.period_months })
                : tPlan("freeTotal"),
              amount: plan.amount ? fmt.vnd(plan.amount) : tPlan("free"),
            })}
          </span>
          {awaiting && (
            <button
              type="button"
              onClick={onChangePlan}
              className="font-semibold text-[#123b70] hover:underline"
            >
              {t("changePlan")}
            </button>
          )}
        </div>
      )}
      <div className="mt-5 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200">
        {document ? (
          <ContractDocumentSheet
            hideToolbar
            title={document.title}
            contractNumber={document.agreement_number}
            placeAndDate={document.place_and_date}
            content={document.content}
            signatures={{
              left: document.signatures.left,
              right: document.signatures.right,
              leftName: document.signatures.left_name,
              rightName: document.signatures.right_name,
              leftImage: document.signatures.left_image,
              rightImage: document.signatures.right_image,
              leftSignedAt: document.signatures.left_signed_at,
              rightSignedAt: document.signatures.right_signed_at,
            }}
            documentSha256={document.owner_signed_at ? document.document_sha256 : null}
          />
        ) : (
          <div className="h-96 animate-pulse bg-slate-100" />
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        {agreement?.owner_signed_at && (
          <p className="mr-auto flex items-center gap-2 text-sm text-emerald-700">
            <CheckCircle2 className="size-4" aria-hidden />{" "}
            {t("signed", { time: fmt.dateTime(agreement.owner_signed_at) })}
          </p>
        )}
        {awaiting && (
          <Button
            data-rumi="apply-sign"
            className="rounded-full bg-[#c0262d] hover:bg-[#a51f25]"
            leftIcon={<FileSignature className="size-4" />}
            disabled={!document}
            onClick={() => setOpen(true)}
          >
            {t("signNow")}
          </Button>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("signNow")}</DialogTitle>
          </DialogHeader>
          <SignatureCapture
            returnTo={SELF}
            confirmLabel={t("confirm")}
            pending={sign.isPending}
            disabled={!document}
            onConfirm={(image) => sign.mutate(image)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PayStep({
  state,
  onChecked,
}: {
  state: OwnerOnboardingState;
  onChecked: (next?: OwnerOnboardingState | null) => void;
}) {
  const t = useTranslations("public.ownerApplication.pay");
  const check = useMutation({
    mutationFn: checkOnboardingPayment,
    onSuccess: (response) => {
      if (response.data?.payment?.status === "PENDING") toast.info(t("notFoundYet"));
      onChecked(response.data);
    },
    onError: (error) => toast.apiError(error, t("notFoundYet")),
  });
  const tRoot = useTranslations("public.ownerApplication");
  const paid = state.payment?.status === "PAID";
  const plan = state.agreement?.plan.name ?? "";
  return (
    <div>
      <StepHeader
        icon={paid ? CheckCircle2 : ShieldCheck}
        title={paid ? t("openTitle", { plan }) : t("title")}
        subtitle={paid ? undefined : state.payment ? t("subtitle") : t("expiredBody")}
      />
      {state.payment && (
        <div data-rumi="apply-pay" className="mt-6">
          <PlatformPayPanel
            payment={state.payment}
            checking={check.isPending}
            onCheck={() => check.mutate()}
          />
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t pt-5">
        {state.payment && !paid && (
          <p className="mr-auto max-w-xl text-sm leading-6 text-slate-600">{t("laterBody")}</p>
        )}
        {!state.payment && (
          <Link href="/owner/subscription">
            <Button className="rounded-full">{t("choosePlan")}</Button>
          </Link>
        )}
        <Link href="/owner/dashboard">
          <Button variant={paid ? "primary" : "outline"} className="rounded-full">
            {tRoot("goOwnerDashboard")}
          </Button>
        </Link>
      </div>
    </div>
  );
}

function ReviewStep({ state }: { state: OwnerOnboardingState }) {
  const t = useTranslations("public.ownerApplication.review");
  const tRoot = useTranslations("public.ownerApplication");
  const fmt = useFormat();
  const app = state.application;
  if (app?.status === "APPROVED") {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-8" aria-hidden />
        </span>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">{t("approvedTitle")}</h2>
        {state.agreement?.platform_signed_at && (
          <p className="mt-2 text-slate-600">
            {t("approvedBody", { time: fmt.dateTime(state.agreement.platform_signed_at) })}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/owner/dashboard">
            <Button className="rounded-full">{tRoot("goOwnerDashboard")}</Button>
          </Link>
          <Link href="/print/service-agreement" target="_blank">
            <Button variant="outline" className="rounded-full">
              {tRoot("sign.openPrint")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }
  return (
    <StepHeader
      icon={Clock3}
      title={t("title")}
      subtitle={
        app?.status === "PENDING"
          ? t("waitingBody", { time: fmt.dateTime(app.submitted_at ?? app.updated_at) })
          : t("upcoming")
      }
    />
  );
}

function WithdrawButton({ onDone }: { onDone: (next?: OwnerOnboardingState | null) => void }) {
  const t = useTranslations("public.ownerApplication");
  const [open, setOpen] = useState(false);
  const withdraw = useMutation({
    mutationFn: withdrawOwnerApplication,
    onSuccess: (response) => {
      setOpen(false);
      onDone(response.data);
    },
    onError: (error) => toast.apiError(error, t("loadError")),
  });
  return (
    <div className="mt-4 text-right">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-medium text-slate-500 hover:text-rose-600"
      >
        {t("withdraw")}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        variant="warning"
        title={t("withdrawConfirmTitle")}
        description={t("withdrawConfirmBody")}
        confirmLabel={t("withdraw")}
        isLoading={withdraw.isPending}
        onConfirm={() => withdraw.mutate()}
      />
    </div>
  );
}
