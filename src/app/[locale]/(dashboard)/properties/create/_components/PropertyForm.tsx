"use client";

import { useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProperty } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  createPropertyCreateSchema,
  type PropertyCreateFormValues,
} from "@/lib/validations/property";

export function PropertyForm() {
  const t = useTranslations("properties.properties");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const form = useForm<PropertyCreateFormValues>({
    resolver: zodResolver(createPropertyCreateSchema(locale)),
    defaultValues: { propertyType: "HOUSE", status: "ACTIVE" },
  });
  const mutation = useCreateProperty({
    mutation: {
      onSuccess: async () => {
        toast.success(t("form.successToast"));
        await invalidate.resource("property");
        router.push("/properties");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo tài sản"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: PropertyCreateFormValues) =>
    mutation.mutate({
      data: {
        name: values.name,
        property_type: values.propertyType,
        address_line: values.addressLine,
        city: values.city,
        district: values.district ?? null,
        ward: values.ward ?? null,
        latitude: values.latitude ?? null,
        longitude: values.longitude ?? null,
        status: values.status,
      },
    });
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("form.cardTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={t("form.nameLabel")}
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            {t("form.codeNote")}
          </div>
          <Select
            label={t("common.typeLabel")}
            options={[
              { value: "HOUSE", label: t("labels.typeOption.HOUSE") },
              { value: "MINI_APARTMENT", label: t("labels.typeOption.MINI_APARTMENT") },
              { value: "DORM", label: t("labels.typeOption.DORM") },
              { value: "OTHER", label: t("labels.typeOption.OTHER") },
            ]}
            value={watch("propertyType")}
            onValueChangeSync={(value) =>
              setValue("propertyType", value as PropertyCreateFormValues["propertyType"])
            }
          />
          <Select
            label={t("common.statusLabel")}
            options={[
              { value: "ACTIVE", label: t("labels.status.ACTIVE") },
              { value: "INACTIVE", label: t("labels.status.INACTIVE") },
              { value: "ARCHIVED", label: t("labels.status.ARCHIVED") },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as PropertyCreateFormValues["status"])
            }
          />
          <Input
            className="sm:col-span-2"
            label={t("form.addressLabel")}
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />
          <Input
            label={t("form.cityLabel")}
            error={errors.city?.message}
            {...register("city")}
          />
          <Input label={t("form.districtLabel")} {...register("district")} />
          <Input label={t("form.wardTextLabel")} {...register("ward")} />
          <Input
            label={t("form.latitudeLabel")}
            type="number"
            step="any"
            {...register("latitude", { valueAsNumber: true })}
          />
          <Input
            label={t("form.longitudeLabel")}
            type="number"
            step="any"
            {...register("longitude", { valueAsNumber: true })}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/properties")}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          {t("form.submit")}
        </Button>
      </div>
    </form>
  );
}
