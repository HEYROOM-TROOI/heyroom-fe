"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCreateApartment } from "@/api/endpoints/apartments";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useRouter } from "@/i18n/navigation";
import {
  createApartmentCreateSchema,
  type ApartmentCreateFormValues,
} from "@/lib/validations/apartment";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function ApartmentCreateForm() {
  const t = useTranslations("rooms");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApartmentCreateFormValues>({
    resolver: zodResolver(createApartmentCreateSchema(locale)),
    defaultValues: {
      status: "active",
    },
  });

  const watchBuildingId = watch("buildingId");

  useEffect(() => {
    if (watchBuildingId) {
      setValue("buildingId", watchBuildingId);
    }
  }, [watchBuildingId, setValue]);

  const createApartmentMutation = useCreateApartment({
    mutation: {
      onSuccess: async () => {
        toast.success(t("apartments.create.createSuccess"));
        await invalidate.resource("apartments");
        router.push("/apartments");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("apartments.create.createError"));
      },
    },
  });

  const onSubmit = async (values: ApartmentCreateFormValues) => {
    createApartmentMutation.mutate({
      data: {
        building_id: values.buildingId,
        name: values.name,
        code: values.code,
        floor: values.floor,
        status: values.status,
      },
    });
  };

  const buildingOptions = [
    { value: "", label: t("apartments.form.selectBuildingOption") },
    ...(buildingsData?.data?.rows || []).map((building) => ({
      value: building.id,
      label: `${building.name} (${building.code})`,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("apartments.form.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Select
                label={t("apartments.form.buildingLabel")}
                options={buildingOptions}
                value={watchBuildingId}
                onValueChangeSync={(v) => setValue("buildingId", v)}
                error={errors.buildingId?.message}
                required
              />
            </div>
            <Input
              label={t("apartments.form.nameLabel")}
              placeholder={t("apartments.form.namePlaceholder")}
              error={errors.name?.message}
              required
              {...register("name")}
            />
            <Input
              label={t("apartments.form.codeLabel")}
              placeholder={t("apartments.form.codePlaceholder")}
              error={errors.code?.message}
              required
              {...register("code")}
            />
            <Input
              label={t("apartments.form.floorLabel")}
              type="number"
              placeholder={t("apartments.form.floorPlaceholder")}
              error={errors.floor?.message}
              {...register("floor", { valueAsNumber: true })}
            />
            <Select
              label={t("apartments.form.statusLabel")}
              options={[
                { value: "active", label: t("apartments.status.active") },
                { value: "inactive", label: t("apartments.status.inactive") },
              ]}
              value={watch("status")}
              onValueChangeSync={(v) => setValue("status", v as "active" | "inactive")}
              error={errors.status?.message}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/apartments")}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {t("apartments.create.submit")}
        </Button>
      </div>
    </form>
  );
}
