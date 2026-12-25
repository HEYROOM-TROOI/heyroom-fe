"use client";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateRoom } from "@/api/endpoints/room";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetBuildings } from "@/api/endpoints/building";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { createRoomCreateSchema, type RoomCreateFormValues } from "@/lib/validations/room";
export function RoomCreateForm() {
  const t = useTranslations("rooms");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const form = useForm<RoomCreateFormValues>({
    resolver: zodResolver(createRoomCreateSchema(locale)),
    defaultValues: {
      status: "VACANT",
      publicVisibility: "PRIVATE",
      capacity: 1,
      monthlyRent: 0,
    },
  });
  const propertyId = form.watch("propertyId");
  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
  });
  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    property_id: propertyId,
    sortField: "name",
    sortOrder: "asc",
  });
  const mutation = useCreateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success(t("rooms.create.createSuccess"));
        await invalidate.resource("rooms");
        router.push("/rooms");
      },
      onError: (error: unknown) => toast.apiError(error, t("rooms.create.createError")),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: RoomCreateFormValues) =>
    mutation.mutate({
      data: {
        property_id: values.propertyId,
        building_id: values.buildingId ?? undefined,
        name: values.name,
        floor: values.floor ?? null,
        area_m2: values.areaM2 ?? null,
        capacity: values.capacity,
        monthly_rent: values.monthlyRent,
        status: values.status,
        public_visibility: values.publicVisibility,
      },
    });
  const propertyOptions = [
    { value: "", label: t("rooms.form.selectPropertyOption") },
    ...(propertiesData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
  const buildingOptions = [
    { value: "", label: t("rooms.form.noBuildingOption") },
    ...(buildingsData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("rooms.form.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div data-rumi="room-place">
            <Select
              label={t("rooms.form.propertyLabel")}
              options={propertyOptions}
              value={propertyId}
              onValueChangeSync={(value) => {
                setValue("propertyId", value);
                setValue("buildingId", undefined);
              }}
              error={errors.propertyId?.message}
              required
            />
          </div>
          <div>
            <Select
              label={t("rooms.form.buildingLabel")}
              options={buildingOptions}
              value={watch("buildingId") ?? ""}
              onValueChangeSync={(value) => setValue("buildingId", value || undefined)}
              disabled={!propertyId}
            />
          </div>
          <div data-rumi="room-name">
            <Input
              label={t("rooms.form.nameLabel")}
              error={errors.name?.message}
              {...register("name")}
            />
          </div>
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            {t("rooms.form.autoCodeHint")}
          </p>
          <Input
            label={t("rooms.form.floorLabel")}
            type="number"
            {...register("floor", { valueAsNumber: true })}
          />
          <Input
            label={t("rooms.form.areaLabel")}
            type="number"
            step="any"
            {...register("areaM2", { valueAsNumber: true })}
          />
          <Input
            label={t("rooms.form.capacityLabel")}
            type="number"
            min={1}
            error={errors.capacity?.message}
            {...register("capacity", { valueAsNumber: true })}
          />
          <div data-rumi="room-rent">
            <Input
              label={t("rooms.form.monthlyRentLabel")}
              type="number"
              min={0}
              error={errors.monthlyRent?.message}
              {...register("monthlyRent", { valueAsNumber: true })}
            />
          </div>
          <Select
            label={t("rooms.form.statusLabel")}
            options={[
              { value: "VACANT", label: t("rooms.status.VACANT") },
              { value: "RESERVED", label: t("rooms.status.RESERVED") },
              { value: "OCCUPIED", label: t("rooms.status.OCCUPIED") },
              { value: "MAINTENANCE", label: t("rooms.status.MAINTENANCE") },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as RoomCreateFormValues["status"])
            }
          />
          <div data-rumi="room-visibility">
            <Select
              label={t("rooms.form.visibilityLabel")}
              options={[
                { value: "PRIVATE", label: t("rooms.visibility.PRIVATE") },
                { value: "PUBLIC", label: t("rooms.visibility.PUBLIC") },
              ]}
              value={watch("publicVisibility")}
              onValueChangeSync={(value) =>
                setValue("publicVisibility", value as RoomCreateFormValues["publicVisibility"])
              }
            />
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/rooms")}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          data-rumi="room-save"
          loading={isSubmitting || mutation.isPending}
        >
          {t("rooms.create.submit")}
        </Button>
      </div>
    </form>
  );
}
