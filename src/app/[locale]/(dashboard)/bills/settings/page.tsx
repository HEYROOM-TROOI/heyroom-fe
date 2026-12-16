"use client";

import { SepayConnectCard } from "@/components/payments/SepayConnectCard";
import { useAuthStore } from "@/lib/stores/auth.store";

import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarClock,
  Droplets,
  Minus,
  Plus,
  Play,
  Receipt,
  Save,
  Trash2,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Select } from "@/components/ui/select";
import { mainInstance } from "@/api/mutator/custom-instance";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { bankName } from "@/lib/banks";
import {
  billingQueryKeys,
  getPaymentAccounts,
  getBillingProperties,
  getBillingSettings,
  runPropertyBilling,
  saveBillingSettings,
  setContractOccupancy,
  type FeeItem,
} from "@/lib/api/billing";

interface FormState {
  electricity: string;
  water: string;
  dueDay: string;
  billingDay: string;
  reminderDays: string;
  autoGenerate: boolean;
  autoIssue: boolean;
  waterMode: "METER" | "PER_PERSON";
  fees: FeeItem[];
  bankBin: string;
  accountNumber: string;
  accountName: string;
  /** Linked owner payout account id, "legacy" for a manually typed account, "" for none. */
  account: string;
}

/** Common Vietnamese boarding-house fees; the owner turns on only what the property charges. */
const FEE_TEMPLATES: Array<Pick<FeeItem, "name" | "unit" | "unit_price">> = [
  { name: "Internet / Wi-Fi", unit: "PERSON", unit_price: 100_000 },
  { name: "Rác", unit: "ROOM", unit_price: 20_000 },
  { name: "Gửi xe máy", unit: "VEHICLE", unit_price: 150_000 },
  { name: "Vệ sinh khu chung", unit: "PERSON", unit_price: 30_000 },
  { name: "Phí dịch vụ", unit: "ROOM", unit_price: 100_000 },
  { name: "Máy giặt chung", unit: "PERSON", unit_price: 50_000 },
];

/** Bank fields sent with the settings: a linked account wins on the server, a legacy typed account is kept as is. */
function bankFieldsFor(
  form: FormState,
  accounts: Array<{
    id: string;
    bank_bin: string;
    account_number: string;
    account_name: string;
  }>,
) {
  const account = accounts.find((row) => row.id === form.account);
  if (account)
    return {
      payment_account_id: account.id,
      bank_bin: account.bank_bin,
      bank_account_number: account.account_number,
      bank_account_name: account.account_name,
    };
  if (form.account === "legacy")
    return {
      payment_account_id: null,
      bank_bin: form.bankBin,
      bank_account_number: form.accountNumber,
      bank_account_name: form.accountName,
    };
  return {
    payment_account_id: null,
    bank_bin: null,
    bank_account_number: null,
    bank_account_name: null,
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMPTY_FORM: FormState = {
  electricity: "",
  water: "",
  dueDay: "5",
  billingDay: "1",
  reminderDays: "3",
  autoGenerate: true,
  autoIssue: false,
  waterMode: "METER",
  fees: [],
  bankBin: "",
  accountNumber: "",
  accountName: "",
  account: "",
};

function toFormState(
  value: NonNullable<Awaited<ReturnType<typeof getBillingSettings>>["data"]>,
): FormState {
  return {
    electricity:
      value.electricity_unit_price == null ? "" : String(Number(value.electricity_unit_price)),
    water: value.water_unit_price == null ? "" : String(Number(value.water_unit_price)),
    dueDay: String(value.due_day ?? 5),
    billingDay: String(value.billing_day ?? 1),
    reminderDays: String(value.reading_reminder_days ?? 3),
    autoGenerate: value.auto_generate ?? true,
    autoIssue: value.auto_issue ?? false,
    waterMode: value.water_mode ?? "METER",
    fees: (value.fee_items ?? []).map((fee) => ({
      ...fee,
      unit_price: Number(fee.unit_price),
    })),
    bankBin: value.bank_bin ?? "",
    accountNumber: value.bank_account_number ?? "",
    accountName: value.bank_account_name ?? "",
    account: value.payment_account_id ?? (value.bank_account_number ? "legacy" : ""),
  };
}

export default function BillingSettingsPage() {
  const t = useTranslations("billing");
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [propertyId, setPropertyId] = useState(() => {
    const param = searchParams.get("property_id");
    return param && UUID_RE.test(param) ? param : "";
  });
  const [formDraft, setFormDraft] = useState<{ propertyId: string; form: FormState } | null>(
    null,
  );
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
  });
  const propertyOptions = useMemo(
    () => (properties.data?.data?.rows ?? []).map((p) => ({ value: p.id, label: p.name })),
    [properties.data],
  );
  const settings = useQuery({
    queryKey: propertyId
      ? billingQueryKeys.settings(propertyId)
      : ["billing-settings", "none"],
    queryFn: ({ signal }) => getBillingSettings(propertyId, signal),
    enabled: Boolean(propertyId),
  });
  const accounts = useQuery({
    queryKey: billingQueryKeys.paymentAccounts,
    queryFn: ({ signal }) => getPaymentAccounts(signal),
    enabled: user?.roles?.includes("owner") ?? false,
  });
  const accountRows = accounts.data?.data?.rows ?? [];
  const serverForm = settings.data?.data ? toFormState(settings.data.data) : EMPTY_FORM;
  const form = formDraft?.propertyId === propertyId ? formDraft.form : serverForm;
  const disabled = !propertyId || settings.isLoading;

  const save = useMutation({
    mutationFn: () =>
      saveBillingSettings(propertyId, {
        property_id: propertyId,
        electricity_unit_price: form.electricity.trim() ? Number(form.electricity) : null,
        water_unit_price: form.water.trim() ? Number(form.water) : null,
        service_amount: 0,
        due_day: Number(form.dueDay),
        billing_day: Number(form.billingDay),
        reading_reminder_days: Number(form.reminderDays),
        auto_generate: form.autoGenerate,
        auto_issue: form.autoIssue,
        water_mode: form.waterMode,
        fee_items: form.fees.map((fee) => ({
          ...(fee.id ? { id: fee.id } : {}),
          name: fee.name.trim(),
          unit: fee.unit,
          unit_price: fee.unit_price,
          is_active: fee.is_active,
        })),
        ...bankFieldsFor(form, accountRows),
      }),
    onSuccess: async () => {
      toast.success(t("settings.savedToast"));
      await queryClient.invalidateQueries({ queryKey: billingQueryKeys.settings(propertyId) });
      setFormDraft(null);
    },
    onError: (error) => toast.apiError(error, t("settings.errorToast")),
  });
  const run = useMutation({
    mutationFn: () => runPropertyBilling(propertyId),
    onSuccess: (response) => {
      const data = response.data;
      toast.success(
        t("auto.runDone", {
          period: data?.period ?? "",
          created: data?.created ?? 0,
          issued: data?.issued ?? 0,
          waiting: data?.waiting ?? 0,
        }),
      );
      void queryClient.invalidateQueries({ queryKey: billingQueryKeys.settings(propertyId) });
    },
    onError: (error) => toast.apiError(error, t("auto.runError")),
  });

  const patch = (changes: Partial<FormState>) => {
    if (!propertyId) return;
    setFormDraft((current) => ({
      propertyId,
      form: { ...(current?.propertyId === propertyId ? current.form : form), ...changes },
    }));
  };
  const patchFee = (index: number, changes: Partial<FeeItem>) =>
    patch({ fees: form.fees.map((fee, i) => (i === index ? { ...fee, ...changes } : fee)) });
  const numericValid = [
    form.electricity,
    form.water,
    form.dueDay,
    form.billingDay,
    form.reminderDays,
  ].every(
    (value) => value === "" || (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))),
  );
  const feesValid = form.fees.every(
    (fee) => fee.name.trim().length >= 2 && fee.unit_price >= 0,
  );
  const formValid =
    propertyId &&
    numericValid &&
    feesValid &&
    Number(form.dueDay) >= 1 &&
    Number(form.dueDay) <= 31 &&
    Number(form.billingDay) >= 1 &&
    Number(form.billingDay) <= 28;
  const accountOptions = [
    ...accountRows.map((row) => ({
      value: row.id,
      label: `${bankName(row.bank_bin)} · ${row.account_number} · ${row.label || row.account_name}${row.is_default ? ` (${t("accounts.default")})` : ""}`,
    })),
    ...(serverForm.account === "legacy"
      ? [
          {
            value: "legacy",
            label: `${bankName(serverForm.bankBin)} · ${serverForm.accountNumber} · ${serverForm.accountName}`,
          },
        ]
      : []),
    { value: "none", label: t("accounts.settingsNone") },
  ];
  const isOwner = user?.roles?.includes("owner") ?? false;
  const unused = FEE_TEMPLATES.filter(
    (template) =>
      !form.fees.some((fee) => fee.name.toLowerCase() === template.name.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
        actions={
          <Link href="/bills">
            <Button variant="outline" leftIcon={<ArrowLeft />}>
              {t("settings.backToBills")}
            </Button>
          </Link>
        }
      />
      <div className="grid max-w-5xl gap-6">
        <section className="rounded-2xl border bg-white p-6">
          <div className="max-w-md">
            <Select
              label={t("common.propertyLabel")}
              required
              options={propertyOptions}
              value={propertyId}
              onValueChange={(value) => {
                setPropertyId(value);
                setFormDraft(null);
              }}
              placeholder={t("common.propertyPlaceholder")}
            />
          </div>
        </section>

        <Card icon={CalendarClock} title={t("auto.title")} description={t("auto.description")}>
          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label={t("auto.billingDay")}
              type="number"
              min={1}
              max={28}
              disabled={disabled}
              value={form.billingDay}
              onChange={(event) => patch({ billingDay: event.target.value })}
            />
            <Input
              label={t("settings.dueDayLabel")}
              type="number"
              min={1}
              max={31}
              disabled={disabled}
              value={form.dueDay}
              onChange={(event) => patch({ dueDay: event.target.value })}
            />
            <Input
              label={t("auto.reminderDays")}
              type="number"
              min={0}
              max={10}
              disabled={disabled}
              value={form.reminderDays}
              onChange={(event) => patch({ reminderDays: event.target.value })}
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            {t("auto.scheduleHint", {
              billing: form.billingDay || "1",
              due: form.dueDay || "5",
              remind: form.reminderDays || "0",
            })}
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <Toggle
              checked={form.autoGenerate}
              disabled={disabled}
              onChange={(value) =>
                patch({ autoGenerate: value, ...(value ? {} : { autoIssue: false }) })
              }
              title={t("auto.generate")}
              description={t("auto.generateHint")}
            />
            <Toggle
              checked={form.autoIssue}
              disabled={disabled || !form.autoGenerate}
              onChange={(value) => patch({ autoIssue: value })}
              title={t("auto.issue")}
              description={t("auto.issueHint")}
            />
          </div>
          {isOwner && propertyId && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                {settings.data?.data?.last_auto_period
                  ? t("auto.lastRun", { period: settings.data.data.last_auto_period })
                  : t("auto.neverRun")}
              </p>
              <Button
                variant="outline"
                leftIcon={<Play className="size-4" />}
                loading={run.isPending}
                onClick={() => run.mutate()}
              >
                {t("auto.runNow")}
              </Button>
            </div>
          )}
        </Card>

        <Card
          icon={Zap}
          title={t("auto.utilitiesTitle")}
          description={t("auto.utilitiesDescription")}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormattedNumberInput
              label={t("settings.electricityLabel")}
              min={0}
              step={100}
              suffix="₫/kWh"
              disabled={disabled}
              value={form.electricity === "" ? undefined : Number(form.electricity)}
              onValueChange={(value) => patch({ electricity: value?.toString() ?? "" })}
              placeholder={t("common.unconfiguredPlaceholder")}
            />
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Droplets className="size-4 text-sky-500" aria-hidden />
                {t("auto.waterMode")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["METER", "PER_PERSON"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    disabled={disabled}
                    onClick={() => patch({ waterMode: mode })}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                      form.waterMode === mode
                        ? "border-[#123b70] bg-[#123b70]/5 font-semibold text-[#123b70]"
                        : "border-slate-200 text-slate-600 hover:border-slate-300",
                    )}
                  >
                    {t(`auto.water.${mode}`)}
                  </button>
                ))}
              </div>
            </div>
            <FormattedNumberInput
              label={
                form.waterMode === "METER"
                  ? t("settings.waterLabel")
                  : t("auto.waterPerPerson")
              }
              min={0}
              step={1_000}
              suffix={form.waterMode === "METER" ? "₫/m³" : t("auto.perPersonSuffix")}
              disabled={disabled}
              value={form.water === "" ? undefined : Number(form.water)}
              onValueChange={(value) => patch({ water: value?.toString() ?? "" })}
              placeholder={t("common.unconfiguredPlaceholder")}
            />
          </div>
        </Card>

        <Card
          icon={Receipt}
          title={t("auto.feesTitle")}
          description={t("auto.feesDescription")}
        >
          {form.fees.length === 0 ? (
            <p className="rounded-xl border border-dashed p-4 text-sm text-slate-500">
              {t("auto.feesEmpty")}
            </p>
          ) : (
            <ul className="space-y-2">
              {form.fees.map((fee, index) => (
                <li
                  key={fee.id ?? `new-${index}`}
                  className={cn(
                    "grid items-center gap-2 rounded-xl border p-3 sm:grid-cols-[auto_minmax(0,1fr)_150px_210px_auto]",
                    !fee.is_active && "bg-slate-50 opacity-70",
                  )}
                >
                  <label className="flex items-center gap-2 text-xs text-slate-500">
                    <input
                      type="checkbox"
                      className="size-4 accent-[#123b70]"
                      checked={fee.is_active}
                      disabled={disabled}
                      onChange={(event) =>
                        patchFee(index, { is_active: event.target.checked })
                      }
                      aria-label={t("auto.feeActive")}
                    />
                  </label>
                  <input
                    value={fee.name}
                    disabled={disabled}
                    onChange={(event) => patchFee(index, { name: event.target.value })}
                    className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
                    aria-label={t("auto.feeName")}
                  />
                  <select
                    value={fee.unit}
                    disabled={disabled}
                    onChange={(event) =>
                      patchFee(index, { unit: event.target.value as FeeItem["unit"] })
                    }
                    className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                    aria-label={t("auto.feeUnit")}
                  >
                    {(["ROOM", "PERSON", "VEHICLE"] as const).map((unit) => (
                      <option key={unit} value={unit}>
                        {t(`auto.unit.${unit}`)}
                      </option>
                    ))}
                  </select>
                  <FormattedNumberInput
                    min={0}
                    step={10_000}
                    suffix="₫"
                    disabled={disabled}
                    value={fee.unit_price}
                    onValueChange={(value) => patchFee(index, { unit_price: value ?? 0 })}
                    aria-label={t("auto.feePrice")}
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => patch({ fees: form.fees.filter((_, i) => i !== index) })}
                    className="justify-self-end text-slate-400 hover:text-rose-600"
                    aria-label={t("auto.feeRemove")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {unused.map((template) => (
              <button
                key={template.name}
                type="button"
                disabled={disabled}
                onClick={() =>
                  patch({ fees: [...form.fees, { ...template, is_active: true }] })
                }
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[#123b70] hover:text-[#123b70]"
              >
                <Plus className="size-3.5" aria-hidden /> {template.name}
              </button>
            ))}
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                patch({
                  fees: [
                    ...form.fees,
                    { name: "", unit: "ROOM", unit_price: 0, is_active: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="size-3.5" aria-hidden /> {t("auto.feeCustom")}
            </button>
          </div>
        </Card>

        <section className="rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">{t("settings.bankTitle")}</h2>
              <p className="mt-1 text-sm leading-6 text-gray-600">{t("settings.bankNote")}</p>
            </div>
            {isOwner && (
              <Link
                href="/payment-accounts"
                className="text-sm font-semibold text-[#123b70] hover:underline"
              >
                {t("accounts.settingsManage")}
              </Link>
            )}
          </div>
          {isOwner && accountRows.length === 0 && accounts.isSuccess ? (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              {t("accounts.settingsNoAccount")}{" "}
              <Link href="/payment-accounts" className="font-semibold underline">
                {t("accounts.add")}
              </Link>
            </p>
          ) : (
            <div className="mt-4 max-w-xl">
              <Select
                label={t("accounts.settingsAccountLabel")}
                options={accountOptions}
                value={form.account || "none"}
                disabled={disabled || !isOwner}
                onValueChange={(value) => patch({ account: value === "none" ? "" : value })}
                placeholder={t("accounts.settingsAccountPlaceholder")}
              />
              {form.account === "legacy" && (
                <p className="mt-2 text-xs leading-5 text-amber-800">
                  {t("accounts.settingsLegacy", {
                    bank: bankName(form.bankBin),
                    account: form.accountNumber,
                  })}
                </p>
              )}
            </div>
          )}
          {settings.isError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {t("settings.loadError")}
            </p>
          )}
        </section>

        <div className="sticky bottom-4 z-10 flex justify-end">
          <Button
            leftIcon={<Save />}
            loading={save.isPending}
            disabled={!formValid || settings.isLoading || settings.isError}
            onClick={() => save.mutate()}
            className="shadow-lg"
          >
            {t("settings.saveCta")}
          </Button>
        </div>

        {propertyId && isOwner && <OccupancyCard propertyId={propertyId} />}
        {isOwner && <SepayConnectCard />}
      </div>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Zap;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-white p-6">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <Icon className="size-4 text-[#123b70]" aria-hidden />
        {title}
      </h2>
      <p className="mt-1 mb-5 text-sm leading-6 text-slate-600">{description}</p>
      {children}
    </section>
  );
}

function Toggle({
  checked,
  onChange,
  title,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  title: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
        checked ? "border-[#123b70]/40 bg-[#123b70]/5" : "border-slate-200",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <span className="relative mt-0.5 inline-flex">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-[#123b70] peer-focus-visible:ring-2 peer-focus-visible:ring-[#123b70]/40" />
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block text-sm font-semibold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span>
      </span>
    </label>
  );
}

type ContractRow = {
  id: string;
  contract_number: string;
  room_summary?: { name?: string | null } | null;
  occupant_count?: number;
  vehicle_count?: number;
  status: string;
};

/** People and vehicles per active lease: quantities for per-person / per-vehicle fees. */
function OccupancyCard({ propertyId }: { propertyId: string }) {
  const t = useTranslations("billing");
  const queryClient = useQueryClient();
  const contracts = useQuery({
    queryKey: ["/api/v1/contracts", "occupancy", propertyId],
    queryFn: () =>
      mainInstance<{ data?: { rows: ContractRow[] } }>({
        url: "/api/v1/contracts",
        method: "GET",
        params: { property_id: propertyId, pageSize: 100, page: 1 },
      }),
  });
  const rows = (contracts.data?.data?.rows ?? []).filter((row) =>
    ["ACTIVE", "ENDING_SOON", "SIGNED"].includes(row.status),
  );
  const update = useMutation({
    mutationFn: (input: { id: string; occupant_count: number; vehicle_count: number }) =>
      setContractOccupancy(input.id, {
        occupant_count: input.occupant_count,
        vehicle_count: input.vehicle_count,
      }),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: ["/api/v1/contracts", "occupancy", propertyId],
      }),
    onError: (error) => toast.apiError(error, t("auto.occupancyError")),
  });
  return (
    <Card
      icon={Users}
      title={t("auto.occupancyTitle")}
      description={t("auto.occupancyDescription")}
    >
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">{t("auto.occupancyEmpty")}</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900">
                  {row.room_summary?.name ?? row.contract_number}
                </span>
                <span className="block text-xs text-slate-500">{row.contract_number}</span>
              </span>
              <span className="flex items-center gap-5 text-xs text-slate-500">
                <span className="flex items-center gap-2">
                  {t("auto.people")}{" "}
                  <Stepper
                    disabled={update.isPending}
                    label={t("auto.people")}
                    value={row.occupant_count ?? 1}
                    min={1}
                    onChange={(value) =>
                      update.mutate({
                        id: row.id,
                        occupant_count: value,
                        vehicle_count: row.vehicle_count ?? 0,
                      })
                    }
                  />
                </span>
                <span className="flex items-center gap-2">
                  {t("auto.vehicles")}{" "}
                  <Stepper
                    disabled={update.isPending}
                    label={t("auto.vehicles")}
                    value={row.vehicle_count ?? 0}
                    min={0}
                    onChange={(value) =>
                      update.mutate({
                        id: row.id,
                        occupant_count: row.occupant_count ?? 1,
                        vehicle_count: value,
                      })
                    }
                  />
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Stepper({
  value,
  min,
  onChange,
  label,
  disabled,
}: {
  value: number;
  min: number;
  onChange: (value: number) => void;
  label: string;
  disabled: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={label}>
      <button
        type="button"
        disabled={value <= min || disabled}
        onClick={() => onChange(value - 1)}
        className="grid size-7 place-items-center rounded-lg border text-slate-600 disabled:opacity-40"
        aria-label={`${label} −`}
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-6 text-center text-sm font-semibold">{value}</span>
      <button
        type="button"
        disabled={value >= 20 || disabled}
        onClick={() => onChange(value + 1)}
        className="grid size-7 place-items-center rounded-lg border text-slate-600 disabled:opacity-40"
        aria-label={`${label} +`}
      >
        <Plus className="size-3.5" />
      </button>
    </span>
  );
}
