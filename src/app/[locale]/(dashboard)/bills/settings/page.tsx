"use client";

import { SepayConnectCard } from "@/components/payments/SepayConnectCard";
import { useAuthStore } from "@/lib/stores/auth.store";

import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Select } from "@/components/ui/select";
import { toast } from "@/lib/utils/toast";
import { bankName } from "@/lib/banks";
import {
  billingQueryKeys,
  getPaymentAccounts,
  getBillingProperties,
  getBillingSettings,
  saveBillingSettings,
} from "@/lib/api/billing";

interface FormState {
  electricity: string;
  water: string;
  service: string;
  dueDay: string;
  bankBin: string;
  accountNumber: string;
  accountName: string;
  /** Linked owner payout account id, "legacy" for a manually typed account, "" for none. */
  account: string;
}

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
  service: "0",
  dueDay: "5",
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
      value.electricity_unit_price == null ? "" : String(value.electricity_unit_price),
    water: value.water_unit_price == null ? "" : String(value.water_unit_price),
    service: String(value.service_amount ?? 0),
    dueDay: String(value.due_day ?? 5),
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

  const save = useMutation({
    mutationFn: () =>
      saveBillingSettings(propertyId, {
        property_id: propertyId,
        electricity_unit_price: form.electricity.trim() ? Number(form.electricity) : null,
        water_unit_price: form.water.trim() ? Number(form.water) : null,
        service_amount: Number(form.service || 0),
        due_day: Number(form.dueDay),
        ...bankFieldsFor(form, accountRows),
      }),
    onSuccess: async () => {
      toast.success(t("settings.savedToast"));
      await queryClient.invalidateQueries({ queryKey: billingQueryKeys.settings(propertyId) });
      setFormDraft(null);
    },
    onError: (error) => toast.apiError(error, t("settings.errorToast")),
  });

  const set = (key: keyof FormState, value: string) => {
    if (!propertyId) return;
    setFormDraft((current) => ({
      propertyId,
      form: { ...(current?.propertyId === propertyId ? current.form : form), [key]: value },
    }));
  };
  const numericFieldsValid = [form.electricity, form.water, form.service, form.dueDay].every(
    (value) => value === "" || (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))),
  );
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
  const formValid =
    propertyId && numericFieldsValid && Number(form.dueDay) >= 1 && Number(form.dueDay) <= 31;

  // SePay is connected per owner account (staff manage tariffs only).
  const isOwner = user?.roles?.includes("owner") ?? false;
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
      {isOwner && (
        <div className="max-w-3xl">
          <SepayConnectCard />
        </div>
      )}
      <section className="max-w-3xl rounded-2xl border bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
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
          <Input
            label={t("settings.dueDayLabel")}
            type="number"
            min={1}
            max={31}
            disabled={!propertyId || settings.isLoading}
            value={form.dueDay}
            onChange={(event) => set("dueDay", event.target.value)}
          />
          <FormattedNumberInput
            label={t("settings.electricityLabel")}
            min={0}
            step={100}
            suffix="₫/kWh"
            disabled={!propertyId || settings.isLoading}
            value={form.electricity === "" ? undefined : Number(form.electricity)}
            onValueChange={(value) => set("electricity", value?.toString() ?? "")}
            placeholder={t("common.unconfiguredPlaceholder")}
          />
          <FormattedNumberInput
            label={t("settings.waterLabel")}
            min={0}
            step={1_000}
            suffix="₫/m³"
            disabled={!propertyId || settings.isLoading}
            value={form.water === "" ? undefined : Number(form.water)}
            onValueChange={(value) => set("water", value?.toString() ?? "")}
            placeholder={t("common.unconfiguredPlaceholder")}
          />
          <FormattedNumberInput
            label={t("settings.serviceLabel")}
            min={0}
            step={10_000}
            suffix="₫"
            disabled={!propertyId || settings.isLoading}
            value={form.service === "" ? undefined : Number(form.service)}
            onValueChange={(value) => set("service", value?.toString() ?? "")}
          />
        </div>

        <div className="mt-8 border-t pt-6">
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
                disabled={!propertyId || settings.isLoading || !isOwner}
                onValueChange={(value) => set("account", value === "none" ? "" : value)}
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
        </div>

        {settings.isError && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {t("settings.loadError")}
          </p>
        )}
        <div className="mt-6 flex justify-end">
          <Button
            leftIcon={<Save />}
            loading={save.isPending}
            disabled={!formValid || settings.isLoading || settings.isError}
            onClick={() => save.mutate()}
          >
            {t("settings.saveCta")}
          </Button>
        </div>
      </section>
    </div>
  );
}
