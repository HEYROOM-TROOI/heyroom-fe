"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  FileText,
  KeyRound,
  Printer,
  ScanLine,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { reviewPropertyInquiry } from "@/api/endpoints/property-inquiry";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { SignatureCapture } from "@/components/contracts/SignatureCapture";
import { RentalWorkspace } from "@/components/rentals/RentalWorkspace";
import { MoveInPayment } from "@/components/payments/MoveInPayment";
import { Link, usePathname } from "@/i18n/navigation";
import {
  activateContract,
  createContractDraft,
  submitContract,
  updateContractDraft,
} from "@/lib/api/contracts";
import {
  createRentalResident,
  remindRentalTenant,
  RENTALS_QUERY_KEY,
  useRental,
  type RentalProcess,
  type RentalStepKey,
} from "@/lib/api/rentals";
import { vietnamDateString } from "@/lib/i18n/format";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

/** Owner view of one rental: a checkpoint line and the panel of the selected step. */
export default function OwnerRentalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("contracts.rentals");
  const query = useRental(id);
  const rental = query.data?.data;
  // A picked step stays selected until the process moves to another checkpoint.
  const [picked, setPicked] = useState<{ key: RentalStepKey; at: string | null } | null>(null);
  const currentStep = rental?.current_step ?? null;
  const active =
    (picked && picked.at === currentStep ? picked.key : null) ?? currentStep ?? "MOVE_IN";

  if (query.isLoading) return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />;
  if (!rental)
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center text-rose-700">
        {t("loadError")}
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4">
      <Link
        href="/rentals"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
      >
        <ArrowLeft className="size-4" /> {t("backToList")}
      </Link>
      <RentalWorkspace
        rental={rental}
        title={rental.tenant.name}
        meta={`${rental.room?.name ?? "—"} · ${rental.property.name}`}
        badge={<StatusBadge rental={rental} />}
        selected={active}
        onSelect={(key) => setPicked({ key, at: currentStep })}
        stickyTopClass="lg:top-20"
        banner={
          rental.status === "COMPLETED" ? (
            <CompletedBanner rental={rental} />
          ) : rental.status === "CLOSED" ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
              {t("closedNotice")}
            </p>
          ) : null
        }
      >
        <section
          key={active}
          data-rumi="request-now"
          className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm duration-300 motion-reduce:animate-none sm:p-7"
        >
          <StepHeading
            step={active}
            state={rental.steps.find((s) => s.key === active)!.state}
          />
          <div className="mt-5">
            {active === "REQUEST" && <RequestPanel rental={rental} />}
            {active === "PROFILE" && <ProfilePanel rental={rental} />}
            {active === "TERMS" && <TermsPanel rental={rental} />}
            {active === "LESSOR_SIGN" && <LessorSignPanel rental={rental} />}
            {active === "LESSEE_SIGN" && <LesseeSignPanel rental={rental} />}
            {active === "PAYMENT" && <PaymentPanel rental={rental} />}
            {active === "MOVE_IN" && <MoveInPanel rental={rental} />}
          </div>
        </section>
      </RentalWorkspace>
    </div>
  );
}

function useRefresh() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: RENTALS_QUERY_KEY });
    await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
  };
}

function StatusBadge({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const waitingOnMe = rental.steps.some((step) => step.state === "current");
  const tone =
    rental.status === "COMPLETED"
      ? "bg-emerald-50 text-emerald-700"
      : rental.status === "CLOSED"
        ? "bg-rose-50 text-rose-700"
        : waitingOnMe
          ? "bg-[#fff1e5] text-[#b85e15]"
          : "bg-amber-50 text-amber-800";
  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${tone}`}>
      {rental.status === "IN_PROGRESS"
        ? waitingOnMe
          ? t("badge.yourTurn")
          : t("badge.waitingTenant")
        : t(`badge.${rental.status}`)}
    </span>
  );
}

const STEP_ICONS: Record<RentalStepKey, typeof FileText> = {
  REQUEST: CalendarCheck2,
  PROFILE: UserRoundCheck,
  TERMS: FileText,
  LESSOR_SIGN: ShieldCheck,
  LESSEE_SIGN: ShieldCheck,
  PAYMENT: CreditCard,
  MOVE_IN: KeyRound,
};

function StepHeading({ step, state }: { step: RentalStepKey; state: string }) {
  const t = useTranslations("contracts.rentals");
  const Icon = STEP_ICONS[step];
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70]">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{t(`steps.${step}.label`)}</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          {t(
            `steps.${step}.owner.${state === "done" ? "done" : state === "waiting" ? "waiting" : "todo"}`,
          )}
        </p>
      </div>
    </div>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-slate-500">{label}</dt>
          <dd className="mt-0.5 font-semibold break-words text-slate-900">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function RequestPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const refresh = useRefresh();
  const [note, setNote] = useState("");
  const review = useMutation({
    mutationFn: (status: "ACCEPTED" | "DECLINED") =>
      reviewPropertyInquiry(rental.id, {
        status,
        version: rental.version,
        owner_note: note.trim() || null,
      }),
    onSuccess: async (_data, status) => {
      toast.success(
        status === "ACCEPTED" ? t("request.acceptedToast") : t("request.declinedToast"),
      );
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  return (
    <div className="space-y-5">
      <Facts
        rows={[
          [t("request.type"), t(`request.types.${rental.request_type}`)],
          [t("request.contact"), `${rental.tenant.name} · ${rental.tenant.phone ?? ""}`],
          [t("request.email"), rental.tenant.email],
          [
            t("request.preferredAt"),
            rental.preferred_at ? fmt.dateTime(rental.preferred_at) : null,
          ],
          [t("request.moveIn"), rental.move_in_date ? fmt.date(rental.move_in_date) : null],
          [
            t("request.occupants"),
            rental.occupant_count ? String(rental.occupant_count) : null,
          ],
          [t("request.message"), rental.message],
          [t("request.sentAt"), fmt.dateTime(rental.created_at)],
        ]}
      />
      {rental.inquiry_status === "PENDING" ? (
        <div className="space-y-3 rounded-xl border border-[#eee5d5] bg-[#fcfaf5] p-4">
          <label className="block text-sm font-medium text-slate-700" htmlFor="request-note">
            {t("request.noteLabel")}
          </label>
          <textarea
            id="request-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={2000}
            rows={2}
            placeholder={t("request.notePlaceholder")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              className="rounded-full"
              disabled={review.isPending}
              onClick={() =>
                note.trim()
                  ? review.mutate("DECLINED")
                  : toast.error(t("request.reasonRequired"))
              }
            >
              {t("request.decline")}
            </Button>
            <Button
              data-rumi="request-accept"
              className="rounded-full"
              disabled={review.isPending}
              onClick={() => review.mutate("ACCEPTED")}
              leftIcon={<CheckCircle2 className="size-4" />}
            >
              {t("request.accept")}
            </Button>
          </div>
        </div>
      ) : rental.owner_note ? (
        <p className="text-sm text-slate-600">
          <span className="font-medium">{t("request.yourNote")}</span> {rental.owner_note}
        </p>
      ) : null}
    </div>
  );
}

function TenantCard({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const tf = useTranslations("account.legal.fields");
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
      <div>
        <p className="font-semibold text-slate-900">{rental.tenant.name}</p>
        <p className="mt-0.5 text-sm text-slate-600">
          {rental.tenant.email}
          {rental.tenant.phone ? ` · ${rental.tenant.phone}` : ""}
        </p>
        {!rental.tenant.legal_complete && rental.tenant.has_account && (
          <p className="mt-2 text-xs text-amber-800">
            {t("profile.missing", {
              fields: rental.tenant.legal_missing.map((field) => tf(field)).join(", "),
            })}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Chip ok={rental.tenant.has_account} label={t("profile.chips.account")} />
        <Chip ok={rental.tenant.legal_complete} label={t("profile.chips.legal")} />
        <Chip ok={rental.tenant.id_scanned} label={t("profile.chips.idScan")} icon />
      </div>
    </div>
  );
}

function Chip({ ok, label, icon = false }: { ok: boolean; label: string; icon?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
    >
      {icon ? (
        <ScanLine className="size-3.5" aria-hidden />
      ) : (
        <CheckCircle2 className="size-3.5" aria-hidden />
      )}
      {label}
    </span>
  );
}

function RemindButton({ rental, label }: { rental: RentalProcess; label: string }) {
  const t = useTranslations("contracts.rentals");
  const remind = useMutation({
    mutationFn: () => remindRentalTenant(rental.id),
    onSuccess: () => toast.success(t("remindToast")),
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  return (
    <Button
      variant="outline"
      className="rounded-full"
      disabled={remind.isPending || !rental.tenant.has_account}
      onClick={() => remind.mutate()}
      leftIcon={<BellRing className="size-4" />}
    >
      {label}
    </Button>
  );
}

function ProfilePanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const tl = useTranslations("account.legal");
  const refresh = useRefresh();
  const [prefill, setPrefill] = useState({
    full_name: "",
    phone: "",
    id_number: "",
    date_of_birth: "",
    gender: "",
  });
  const link = useMutation({
    mutationFn: () =>
      createRentalResident(rental.id, {
        ...(prefill.full_name.trim() ? { full_name: prefill.full_name.trim() } : {}),
        ...(prefill.phone.trim() ? { phone: prefill.phone.trim() } : {}),
        ...(prefill.id_number.trim() ? { id_number: prefill.id_number.trim() } : {}),
        ...(prefill.date_of_birth ? { date_of_birth: prefill.date_of_birth } : {}),
        ...(prefill.gender ? { gender: prefill.gender as "MALE" | "FEMALE" | "OTHER" } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("profile.linkedToast"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const done = rental.steps.find((step) => step.key === "PROFILE")?.state === "done";

  return (
    <div className="space-y-5">
      <TenantCard rental={rental} />
      {done ? (
        !rental.tenant.legal_complete && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <p>{t("profile.legalPending")}</p>
            <RemindButton rental={rental} label={t("profile.remindLegal")} />
          </div>
        )
      ) : rental.invitation_pending ? (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {t("profile.invitationPending", { email: rental.tenant.email })}
        </p>
      ) : rental.inquiry_status !== "ACCEPTED" ? (
        <p className="text-sm text-slate-500">{t("profile.acceptFirst")}</p>
      ) : (
        <div className="space-y-4">
          <details className="rounded-xl border border-slate-200 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              {t("profile.prefillTitle")}
            </summary>
            <p className="mt-1 text-xs text-slate-500">{t("profile.prefillHint")}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                id="prefill-name"
                label={tl("fields.full_name")}
                value={prefill.full_name}
                onChange={(event) => setPrefill({ ...prefill, full_name: event.target.value })}
              />
              <Input
                id="prefill-phone"
                type="tel"
                label={tl("fields.phone")}
                value={prefill.phone}
                onChange={(event) => setPrefill({ ...prefill, phone: event.target.value })}
              />
              <Input
                id="prefill-id"
                label={tl("fields.id_number")}
                value={prefill.id_number}
                onChange={(event) => setPrefill({ ...prefill, id_number: event.target.value })}
              />
              <Input
                id="prefill-dob"
                type="date"
                label={tl("fields.date_of_birth")}
                value={prefill.date_of_birth}
                onChange={(event) =>
                  setPrefill({ ...prefill, date_of_birth: event.target.value })
                }
              />
              <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
                {tl("fields.gender")}
                <select
                  value={prefill.gender}
                  onChange={(event) => setPrefill({ ...prefill, gender: event.target.value })}
                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal"
                >
                  <option value="">{tl("genderPlaceholder")}</option>
                  <option value="MALE">{tl("gender.MALE")}</option>
                  <option value="FEMALE">{tl("gender.FEMALE")}</option>
                  <option value="OTHER">{tl("gender.OTHER")}</option>
                </select>
              </label>
            </div>
          </details>
          <Button
            className="rounded-full"
            disabled={link.isPending}
            onClick={() => link.mutate()}
            leftIcon={<UserRoundCheck className="size-4" />}
          >
            {t("profile.link")}
          </Button>
        </div>
      )}
    </div>
  );
}

function TermsForm({
  rental,
  initial,
  onSaved,
}: {
  rental: RentalProcess;
  initial: {
    start_date: string;
    end_date: string;
    monthly_rent: number;
    deposit_amount: number;
    payment_day: number;
    contract_type_id: string | null;
    occupant_count?: number;
    vehicle_count?: number;
  };
  onSaved: () => void;
}) {
  const t = useTranslations("contracts.rentals");
  const refresh = useRefresh();
  const [form, setForm] = useState({ occupant_count: 1, vehicle_count: 0, ...initial });
  const types = (
    useGetContractTypes({ page: 1, pageSize: 100 }, { query: { staleTime: 300_000 } }).data
      ?.data?.rows ?? []
  ).filter(
    (type) =>
      type.template && (type.default_rules as { kind?: string } | null)?.kind !== "ANNEX",
  );
  const save = useMutation({
    mutationFn: () => {
      const terms = {
        start_date: form.start_date,
        end_date: form.end_date || null,
        monthly_rent: form.monthly_rent,
        deposit_amount: form.deposit_amount,
        payment_day: form.payment_day,
        contract_type_id: form.contract_type_id,
        occupant_count: form.occupant_count,
        vehicle_count: form.vehicle_count,
      };
      return rental.contract
        ? updateContractDraft(rental.contract.id, {
            ...terms,
            version: rental.contract.version,
          })
        : createContractDraft({
            ...terms,
            property_id: rental.property.id,
            room_id: rental.room!.id,
            resident_id: rental.resident_id!,
          });
    },
    onSuccess: async () => {
      toast.success(t("terms.savedToast"));
      await refresh();
      onSaved();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const valid =
    form.start_date &&
    form.monthly_rent > 0 &&
    form.payment_day >= 1 &&
    form.payment_day <= 31 &&
    (!form.end_date || form.end_date >= form.start_date);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-secondary)] sm:col-span-2 lg:col-span-3">
          {t("terms.template")}
          <select
            value={form.contract_type_id ?? ""}
            onChange={(event) =>
              setForm({ ...form, contract_type_id: event.target.value || null })
            }
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal"
          >
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name_vi}
              </option>
            ))}
          </select>
        </label>
        <Input
          id="terms-start"
          type="date"
          label={`${t("terms.start")} *`}
          value={form.start_date}
          onChange={(event) => setForm({ ...form, start_date: event.target.value })}
        />
        <Input
          id="terms-end"
          type="date"
          label={t("terms.end")}
          min={form.start_date}
          value={form.end_date}
          onChange={(event) => setForm({ ...form, end_date: event.target.value })}
        />
        <Input
          id="terms-payday"
          type="number"
          min={1}
          max={31}
          label={`${t("terms.paymentDay")} *`}
          value={String(form.payment_day)}
          onChange={(event) => setForm({ ...form, payment_day: Number(event.target.value) })}
        />
        <FormattedNumberInput
          label={`${t("terms.rent")} *`}
          value={form.monthly_rent}
          onValueChange={(value) => setForm({ ...form, monthly_rent: value ?? 0 })}
          min={1}
          step={100_000}
          suffix="₫"
        />
        <FormattedNumberInput
          label={t("terms.deposit")}
          value={form.deposit_amount}
          onValueChange={(value) => setForm({ ...form, deposit_amount: value ?? 0 })}
          min={0}
          step={100_000}
          suffix="₫"
        />
        <Input
          id="terms-occupants"
          type="number"
          min={1}
          max={20}
          label={t("terms.occupants")}
          value={String(form.occupant_count)}
          onChange={(event) =>
            setForm({
              ...form,
              occupant_count: Math.max(1, Math.min(20, Number(event.target.value) || 1)),
            })
          }
        />
        <Input
          id="terms-vehicles"
          type="number"
          min={0}
          max={20}
          label={t("terms.vehicles")}
          value={String(form.vehicle_count)}
          onChange={(event) =>
            setForm({
              ...form,
              vehicle_count: Math.max(0, Math.min(20, Number(event.target.value) || 0)),
            })
          }
        />
      </div>
      <p className="text-xs text-slate-500">{t("terms.occupancyHint")}</p>
      <p className="text-xs text-slate-500">{t("terms.prefillHint")}</p>
      <div className="flex justify-end">
        <Button
          className="rounded-full"
          disabled={!valid || save.isPending}
          onClick={() => save.mutate()}
        >
          {rental.contract ? t("terms.update") : t("terms.create")}
        </Button>
      </div>
    </div>
  );
}

function TermsSummary({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const contract = rental.contract!;
  return (
    <Facts
      rows={[
        [t("terms.number"), contract.contract_number],
        [t("terms.rent"), fmt.vnd(contract.monthly_rent)],
        [t("terms.deposit"), fmt.vnd(contract.deposit_amount)],
        [t("terms.start"), fmt.date(contract.start_date)],
        [t("terms.end"), contract.end_date ? fmt.date(contract.end_date) : t("terms.noEnd")],
        [t("terms.paymentDay"), t("terms.paymentDayValue", { day: contract.payment_day })],
        [
          t("terms.occupancy"),
          t("terms.occupancyValue", {
            people: contract.occupant_count ?? 1,
            vehicles: contract.vehicle_count ?? 0,
          }),
        ],
      ]}
    />
  );
}

function PreviewLink({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  return rental.contract ? (
    <Link
      href={`/print/contracts/${rental.contract.id}`}
      target="_blank"
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
    >
      <Printer className="size-4" aria-hidden /> {t("previewContract")}
    </Link>
  ) : null;
}

function TermsPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const [editing, setEditing] = useState(false);
  if (!rental.resident_id)
    return <p className="text-sm text-slate-500">{t("terms.profileFirst")}</p>;
  if (rental.contract && !editing)
    return (
      <div className="space-y-4">
        <TermsSummary rental={rental} />
        <div className="flex flex-wrap items-center gap-4">
          <PreviewLink rental={rental} />
          {rental.contract.status === "DRAFT" && (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setEditing(true)}
            >
              {t("terms.edit")}
            </Button>
          )}
        </div>
      </div>
    );
  const contract = rental.contract;
  const defaults = rental.defaults!;
  return (
    <div className="space-y-4">
      {rental.last_cancelled && !contract && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {t("terms.previousCancelled", { number: rental.last_cancelled.contract_number })}
        </p>
      )}
      <TermsForm
        rental={rental}
        initial={
          contract
            ? {
                start_date: contract.start_date,
                end_date: contract.end_date ?? "",
                monthly_rent: contract.monthly_rent,
                deposit_amount: contract.deposit_amount,
                payment_day: contract.payment_day,
                contract_type_id: contract.contract_type_id ?? defaults.contract_type_id,
                occupant_count: contract.occupant_count ?? 1,
                vehicle_count: contract.vehicle_count ?? 0,
              }
            : defaults
        }
        onSaved={() => setEditing(false)}
      />
    </div>
  );
}

function LessorSignPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const pathname = usePathname();
  const refresh = useRefresh();
  const submit = useMutation({
    mutationFn: (signatureImage?: string) =>
      submitContract(rental.contract!.id, {
        version: rental.contract!.version,
        signature_method: "IN_APP_SIGNATURE",
        consent: true,
        ...(signatureImage ? { signature_image: signatureImage } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("lessor.signedToast"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  if (!rental.contract)
    return <p className="text-sm text-slate-500">{t("lessor.termsFirst")}</p>;
  if (rental.contract.status !== "DRAFT")
    return (
      <div className="space-y-3 text-sm text-slate-600">
        <p>{t("lessor.done")}</p>
        <PreviewLink rental={rental} />
      </div>
    );
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-4">
        <TermsSummary rental={rental} />
        <PreviewLink rental={rental} />
        <p className="text-xs leading-5 text-slate-500">
          {t("lessor.hint", { date: fmt.date(rental.contract.start_date) })}
        </p>
      </div>
      <SignatureCapture
        returnTo={pathname}
        confirmLabel={t("lessor.confirm")}
        pending={submit.isPending}
        onConfirm={(image) => submit.mutate(image)}
      />
    </div>
  );
}

function LesseeSignPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const state = rental.steps.find((step) => step.key === "LESSEE_SIGN")!.state;
  if (state === "upcoming")
    return <p className="text-sm text-slate-500">{t("lessee.notYet")}</p>;
  if (state === "done")
    return (
      <div className="space-y-3 text-sm text-slate-600">
        <p>
          {t("lessee.done", {
            time: rental.contract?.signed_at ? fmt.dateTime(rental.contract.signed_at) : "",
          })}
        </p>
        <PreviewLink rental={rental} />
      </div>
    );
  return (
    <div className="space-y-4">
      <TenantCard rental={rental} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        <p>{rental.tenant.legal_complete ? t("lessee.waiting") : t("lessee.waitingLegal")}</p>
        <RemindButton rental={rental} label={t("lessee.remind")} />
      </div>
    </div>
  );
}

function PaymentPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const state = rental.steps.find((step) => step.key === "PAYMENT")!.state;
  if (state === "upcoming")
    return <p className="text-sm text-slate-500">{t("payment.notYet")}</p>;
  if (
    !rental.move_in_bill &&
    rental.contract &&
    ["ACTIVE", "ENDING_SOON", "ENDED", "TERMINATED"].includes(rental.contract.status)
  )
    return <p className="text-sm text-slate-600">{t("payment.legacy")}</p>;
  return <MoveInPayment rental={rental} viewer="owner" />;
}

function MoveInPanel({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const refresh = useRefresh();
  const today = vietnamDateString();
  const activate = useMutation({
    mutationFn: () => activateContract(rental.contract!.id, rental.contract!.version),
    onSuccess: async () => {
      toast.success(t("moveIn.activatedToast"));
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const state = rental.steps.find((step) => step.key === "MOVE_IN")!.state;
  if (state === "upcoming")
    return <p className="text-sm text-slate-500">{t("moveIn.notYet")}</p>;
  if (state === "done") return <p className="text-sm text-slate-600">{t("moveIn.done")}</p>;
  const startReached = rental.contract!.start_date <= today;
  return (
    <div className="space-y-4">
      <ul className="space-y-2 text-sm">
        <Requirement
          ok={startReached}
          text={t("moveIn.reqStart", { date: fmt.date(rental.contract!.start_date) })}
        />
        <Requirement ok={rental.tenant.id_scanned} text={t("moveIn.reqId")} />
        <Requirement
          ok={Boolean(
            rental.move_in_bill && ["PAID", "DEFERRED"].includes(rental.move_in_bill.state),
          )}
          text={
            rental.move_in_bill?.state === "DEFERRED"
              ? t("moveIn.reqPaymentDeferred")
              : t("moveIn.reqPayment")
          }
        />
      </ul>
      {!rental.tenant.id_scanned && (
        <p className="text-xs text-slate-500">{t("moveIn.idHint")}</p>
      )}
      <Button
        className="rounded-full"
        disabled={!startReached || activate.isPending}
        onClick={() => activate.mutate()}
        leftIcon={<KeyRound className="size-4" />}
      >
        {t("moveIn.activate")}
      </Button>
    </div>
  );
}

function Requirement({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li className="flex items-center gap-2">
      <CheckCircle2
        className={`size-4 ${ok ? "text-emerald-600" : "text-slate-300"}`}
        aria-hidden
      />
      <span className={ok ? "text-slate-800" : "text-slate-500"}>{text}</span>
    </li>
  );
}

function CompletedBanner({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="size-6 text-emerald-600" aria-hidden />
        <div>
          <p className="font-semibold text-emerald-900">{t("completed.title")}</p>
          <p className="text-sm text-emerald-800">{t("completed.owner")}</p>
        </div>
      </div>
      <div className="flex gap-3">
        <PreviewLink rental={rental} />
        <Link
          href="/contracts"
          className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
        >
          {t("completed.vault")}
        </Link>
      </div>
    </div>
  );
}
