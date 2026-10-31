"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useGetApartmentById, useUpdateApartment } from "@/api/endpoints/apartments";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useRouter } from "@/i18n/navigation";
import {
  createApartmentEditSchema,
  type ApartmentEditFormValues,
} from "@/lib/validations/apartment";
import type { ApartmentEditFormProps } from "../_types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function ApartmentEditForm({ apartmentId, mode = "edit" }: ApartmentEditFormProps) {
  const t = useTranslations("rooms");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const isViewMode = mode === "view";

  const { data: apartmentData, isLoading: isLoadingApartment } =
    useGetApartmentById(apartmentId);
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
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApartmentEditFormValues>({
    resolver: zodResolver(createApartmentEditSchema(locale)),
  });

  const updateApartmentMutation = useUpdateApartment({
    mutation: {
      onSuccess: async () => {
        toast.success(t("apartments.edit.updateSuccess"));
        await invalidate.resource("apartments", apartmentId);
        router.push(`/apartments/${apartmentId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("apartments.edit.updateError"));
      },
    },
  });

  useEffect(() => {
    if (apartmentData?.data) {
      reset({
        buildingId: apartmentData.data.building_id,
        name: apartmentData.data.name,
        code: apartmentData.data.code,
        floor: apartmentData.data.floor || undefined,
        status: apartmentData.data.status as "active" | "inactive",
      });
    }
  }, [apartmentData, reset]);

  const onSubmit = async (values: ApartmentEditFormValues) => {
    updateApartmentMutation.mutate({
      id: apartmentId,
      data: {
        building_id: values.buildingId,
        name: values.name,
        code: values.code,
        floor: values.floor,
        status: values.status,
      },
    });
  };

  if (isLoadingApartment) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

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
                value={watch("buildingId")}
                onValueChangeSync={(v) => setValue("buildingId", v)}
                error={errors.buildingId?.message}
                required
                disabled={isViewMode}
              />
            </div>
            <Input
              label={t("apartments.form.nameLabel")}
              placeholder={t("apartments.form.namePlaceholder")}
              error={errors.name?.message}
              required
              disabled={isViewMode}
              {...register("name")}
            />
            <Input
              label={t("apartments.form.codeLabel")}
              placeholder={t("apartments.form.codePlaceholder")}
              error={errors.code?.message}
              required
              disabled={isViewMode}
              {...register("code")}
            />
            <Input
              label={t("apartments.form.floorLabel")}
              type="number"
              placeholder={t("apartments.form.floorPlaceholder")}
              error={errors.floor?.message}
              disabled={isViewMode}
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
              disabled={isViewMode}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {isViewMode ? (
          <Button type="button" onClick={() => router.push(`/apartments/${apartmentId}/edit`)}>
            {t("common.edit")}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/apartments/${apartmentId}`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {t("common.update")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
