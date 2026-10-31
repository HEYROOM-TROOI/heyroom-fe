"use client";
import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetBuildingById, useUpdateBuilding } from "@/api/endpoints/building";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  createBuildingEditSchema,
  type BuildingEditFormValues,
} from "@/lib/validations/building";
import type { BuildingEditFormProps } from "../_types";
export function BuildingEditForm({ buildingId, mode = "edit" }: BuildingEditFormProps) {
  const t = useTranslations("properties.buildings");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const { data, isLoading } = useGetBuildingById(buildingId);
  const form = useForm<BuildingEditFormValues>({
    resolver: zodResolver(createBuildingEditSchema(locale)),
  });
  const mutation = useUpdateBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success(t("form.updateSuccessToast"));
        await invalidate.resource("buildings", buildingId);
        router.push(`/buildings/${buildingId}`);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể cập nhật tòa nhà"),
    },
  });
  useEffect(() => {
    const item = data?.data;
    if (item)
      form.reset({
        name: item.name,
        code: item.code,
        floorCount: item.floor_count,
        addressOverride: item.address_override,
        status: item.status,
      });
  }, [data, form]);
  if (isLoading)
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: BuildingEditFormValues) =>
    mutation.mutate({
      id: buildingId,
      data: {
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
          <Input
            label={t("form.nameLabel")}
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Input
            label={t("form.codeLabel")}
            error={errors.code?.message}
            readOnly
            {...register("code")}
          />
          <Input
            label={t("form.floorCountLabel")}
            type="number"
            error={errors.floorCount?.message}
            disabled={readOnly}
            {...register("floorCount", { valueAsNumber: true })}
          />
          <Input
            className="sm:col-span-2"
            label={t("form.addressOverrideLabel")}
            error={errors.addressOverride?.message}
            disabled={readOnly}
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
              setValue("status", value as BuildingEditFormValues["status"])
            }
            disabled={readOnly}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        {readOnly ? (
          <Button type="button" onClick={() => router.push(`/buildings/${buildingId}/edit`)}>
            {t("form.edit")}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/buildings/${buildingId}`)}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              {t("form.update")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
