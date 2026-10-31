"use client";

import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { toast } from "@/lib/utils/toast";
import {
  billingQueryKeys,
  generateBillingBills,
  getBillingProperties,
} from "@/lib/api/billing";

function currentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function BillCreateForm() {
  const t = useTranslations("billing");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [propertyId, setPropertyId] = useState("");
  const [period, setPeriod] = useState(currentPeriod);
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
  });
  const options = useMemo(
    () =>
      (properties.data?.data?.rows ?? []).map((property) => ({
        value: property.id,
        label: property.name,
      })),
    [properties.data],
  );
  const generate = useMutation({
    mutationFn: () => generateBillingBills({ property_id: propertyId, period }),
    onSuccess: async (response) => {
      const result = response.data;
      toast.success(
        t("billCreate.successToast", {
          created: result?.created ?? 0,
          skipped: result?.skipped_existing ?? 0,
        }),
      );
      await queryClient.invalidateQueries({ queryKey: billingQueryKeys.bills });
      router.push("/bills");
    },
    onError: (error) => toast.apiError(error, t("billCreate.errorToast")),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("billCreate.title")}
        description={t("billCreate.description")}
        actions={
          <Link href="/bills">
            <Button variant="outline" leftIcon={<ArrowLeft />}>
              {t("common.back")}
            </Button>
          </Link>
        }
      />
      <section className="max-w-2xl rounded-2xl border bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label={t("common.propertyLabel")}
            required
            options={options}
            value={propertyId}
            onValueChange={setPropertyId}
            placeholder={
              properties.isLoading
                ? t("common.propertyLoading")
                : t("common.propertyPlaceholder")
            }
            disabled={properties.isLoading || options.length === 0}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("billCreate.periodLabel")}
            <input
              type="month"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="h-10 rounded-md border px-3"
            />
          </label>
        </div>
        <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          {t("billCreate.info")}
        </div>
        <div className="mt-6 flex justify-end">
          <Button
            leftIcon={<FilePlus2 />}
            loading={generate.isPending}
            disabled={!propertyId || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)}
            onClick={() => generate.mutate()}
          >
            {t("billCreate.submitCta")}
          </Button>
        </div>
      </section>
    </div>
  );
}
