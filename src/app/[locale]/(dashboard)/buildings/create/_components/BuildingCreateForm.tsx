"use client";
import { useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBuilding } from "@/api/endpoints/building";
import { useGetProperties } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  createBuildingCreateSchema,
  type BuildingCreateFormValues,
} from "@/lib/validations/building";
export function BuildingCreateForm() {
  const t = useTranslations("properties.buildings");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
  });
  const form = useForm<BuildingCreateFormValues>({
    resolver: zodResolver(createBuildingCreateSchema(locale)),
    defaultValues: { status: "ACTIVE" },
  });
  const mutation = useCreateBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success(t("form.successToast"));
        await invalidate.resource("buildings");
        router.push("/buildings");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo tòa nhà"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const propertyOptions = [
    { value: "", label: t("form.propertyPlaceholder") },
    ...(propertiesData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
  const submit = (values: BuildingCreateFormValues) =>
    mutation.mutate({
      data: {
        property_id: values.propertyId,
        name: values.name,
        floor_count: values.floorCount ?? null,
        address_override: values.addressOverride ?? null,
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
          <div className="sm:col-span-2">
            <Select
              label={t("form.propertyLabel")}
              options={propertyOptions}
              value={watch("propertyId")}
              onValueChangeSync={(value) => setValue("propertyId", value)}
              error={errors.propertyId?.message}
              required
            />
          </div>
          <Input
            label={t("form.nameLabel")}
            error={errors.name?.message}
            {...register("name")}
          />
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            {t("form.codeNote")}
          </p>
          <Input
            label={t("form.floorCountLabel")}
            type="number"
            error={errors.floorCount?.message}
            {...register("floorCount", { valueAsNumber: true })}
          />
          <Input
            className="sm:col-span-2"
            label={t("form.addressOverrideLabel")}
            error={errors.addressOverride?.message}
            {...register("addressOverride")}
          />
          <Select
            label={t("form.statusLabel")}
            options={[
              { value: "ACTIVE", label: t("status.ACTIVE") },
              { value: "INACTIVE", label: t("status.INACTIVE") },
              { value: "ARCHIVED", label: t("status.ARCHIVED") },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as BuildingCreateFormValues["status"])
            }
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/buildings")}>
          {t("cancel")}
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          {t("form.submit")}
        </Button>
      </div>
    </form>
  );
}
