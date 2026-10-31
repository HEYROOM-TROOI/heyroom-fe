"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { useCreateRoom } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  propertyRoomCreateSchema,
  type PropertyRoomCreateFormValues,
} from "@/lib/validations/room";

export function PropertyRoomCreateForm({
  propertyId,
  buildingId,
  floor,
}: {
  propertyId: string;
  buildingId?: string;
  floor?: number;
}) {
  const t = useTranslations("properties.properties");
  const router = useRouter();
  const invalidate = useInvalidate();
  const backToProperty = () => router.push(`/properties/${propertyId}`);
  const form = useForm<PropertyRoomCreateFormValues>({
    resolver: zodResolver(propertyRoomCreateSchema),
    defaultValues: {
      propertyId,
      buildingId,
      floor: floor ?? 1,
      areaM2: 10,
      capacity: 2,
      monthlyRent: 1_000_000,
      status: "VACANT",
      publicVisibility: "PRIVATE",
    },
  });
  const mutation = useCreateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success(t("roomCreate.createdToast"));
        await invalidate.resource("rooms");
        backToProperty();
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo phòng"),
    },
  });
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  const submit = (values: PropertyRoomCreateFormValues) =>
    mutation.mutate({
      data: {
        property_id: propertyId,
        building_id: buildingId,
        name: values.name,
        floor: values.floor ?? null,
        area_m2: values.areaM2 ?? null,
        capacity: values.capacity,
        monthly_rent: values.monthlyRent,
        status: values.status,
        public_visibility: values.publicVisibility,
      },
    });

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("roomCreate.cardTitle")}</CardTitle>
          <p className="text-sm text-slate-500">{t("roomCreate.cardNote")}</p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input
            className="sm:col-span-2"
            label={t("roomCreate.nameLabel")}
            error={errors.name?.message}
            {...register("name")}
          />
          <Controller
            control={control}
            name="floor"
            render={({ field }) => (
              <FormattedNumberInput
                label={t("roomCreate.floorLabel")}
                value={field.value ?? undefined}
                onValueChange={field.onChange}
                min={1}
                max={300}
                step={1}
                error={errors.floor?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="areaM2"
            render={({ field }) => (
              <FormattedNumberInput
                label={t("roomCreate.areaLabel")}
                value={field.value ?? undefined}
                onValueChange={field.onChange}
                min={1}
                max={1000}
                step={1}
                maximumFractionDigits={2}
                suffix="m²"
                error={errors.areaM2?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="capacity"
            render={({ field }) => (
              <FormattedNumberInput
                label={t("roomCreate.capacityLabel")}
                value={field.value}
                onValueChange={field.onChange}
                min={1}
                max={100}
                step={1}
                suffix={t("labels.peopleSuffix")}
                error={errors.capacity?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="monthlyRent"
            render={({ field }) => (
              <FormattedNumberInput
                label={t("roomCreate.rentLabel")}
                value={field.value}
                onValueChange={field.onChange}
                min={0}
                step={100_000}
                suffix="₫"
                error={errors.monthlyRent?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                label={t("common.statusLabel")}
                options={[
                  { value: "VACANT", label: t("labels.roomStatus.VACANT") },
                  { value: "RESERVED", label: t("labels.roomStatus.RESERVED") },
                  { value: "OCCUPIED", label: t("labels.roomStatus.OCCUPIED") },
                  { value: "MAINTENANCE", label: t("labels.roomStatus.MAINTENANCE") },
                ]}
                value={field.value}
                onValueChangeSync={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="publicVisibility"
            render={({ field }) => (
              <Select
                label={t("roomCreate.visibilityLabel")}
                options={[
                  { value: "PRIVATE", label: t("labels.visibility.PRIVATE") },
                  { value: "PUBLIC", label: t("labels.visibility.PUBLIC") },
                ]}
                value={field.value}
                onValueChangeSync={field.onChange}
              />
            )}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={backToProperty}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          {t("roomCreate.submit")}
        </Button>
      </div>
    </form>
  );
}
