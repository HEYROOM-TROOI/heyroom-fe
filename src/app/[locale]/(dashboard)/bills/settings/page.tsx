"use client";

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
import {
  billingQueryKeys,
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
  };
}

export default function BillingSettingsPage() {
  const t = useTranslations("billing");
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
        bank_bin: form.bankBin.trim() || null,
        bank_account_number: form.accountNumber.trim() || null,
        bank_account_name: form.accountName.trim() || null,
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
  const bankCount = [form.bankBin, form.accountNumber, form.accountName].filter((value) =>
    value.trim(),
  ).length;
  const bankFieldsValid =
    bankCount === 0 ||
    (bankCount === 3 &&
      /^\d{6}$/.test(form.bankBin) &&
      /^[A-Za-z0-9]{6,34}$/.test(form.accountNumber) &&
      form.accountName.trim().length >= 5);
  const formValid =
    propertyId &&
    numericFieldsValid &&
    bankFieldsValid &&
    Number(form.dueDay) >= 1 &&
    Number(form.dueDay) <= 31;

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
          <h2 className="text-base font-semibold">{t("settings.bankTitle")}</h2>
          <p className="mt-1 text-sm leading-6 text-gray-600">{t("settings.bankNote")}</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Input
              label={t("settings.bankBinLabel")}
              inputMode="numeric"
              disabled={!propertyId || settings.isLoading}
              value={form.bankBin}
              onChange={(event) => set("bankBin", event.target.value)}
              placeholder={t("settings.bankBinPlaceholder")}
            />
            <Input
              label={t("settings.accountNumberLabel")}
              disabled={!propertyId || settings.isLoading}
              value={form.accountNumber}
              onChange={(event) => set("accountNumber", event.target.value)}
            />
            <Input
              label={t("settings.accountNameLabel")}
              disabled={!propertyId || settings.isLoading}
              value={form.accountName}
              onChange={(event) => set("accountName", event.target.value)}
              className="sm:col-span-2"
            />
          </div>
          {bankCount > 0 && bankCount < 3 && (
            <p className="mt-2 text-sm text-red-600">{t("settings.bankIncompleteWarning")}</p>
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
