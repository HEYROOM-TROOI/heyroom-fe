"use client";
import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetRoomById, useUpdateRoom } from "@/api/endpoints/room";
import { useGetBuildings } from "@/api/endpoints/building";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { createRoomEditSchema, type RoomEditFormValues } from "@/lib/validations/room";
import type { RoomEditFormProps } from "../_types";
export function RoomEditForm({ roomId, mode = "edit" }: RoomEditFormProps) {
  const t = useTranslations("rooms");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const { data, isLoading } = useGetRoomById(roomId);
  const propertyId = data?.data?.property_id;
  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    property_id: propertyId,
    sortField: "name",
    sortOrder: "asc",
  });
  const form = useForm<RoomEditFormValues>({
    resolver: zodResolver(createRoomEditSchema(locale)),
  });
  const mutation = useUpdateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success(t("rooms.edit.updateSuccess"));
        await invalidate.resource("rooms", roomId);
        router.push(`/rooms/${roomId}?propertyId=${propertyId}`);
      },
      onError: (error: unknown) => toast.apiError(error, t("rooms.edit.updateError")),
    },
  });
  useEffect(() => {
    const item = data?.data;
    if (item)
      form.reset({
        buildingId: item.building_id ?? undefined,
        name: item.name,
        code: item.code,
        floor: item.floor,
        areaM2: item.area_m2,
        capacity: item.capacity,
        monthlyRent: item.monthly_rent,
        status: item.status,
        publicVisibility: item.public_visibility,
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
  const submit = (values: RoomEditFormValues) =>
    mutation.mutate({
      id: roomId,
      data: {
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
          <div className="sm:col-span-2">
            <Select
              label={t("rooms.form.buildingLabel")}
              options={buildingOptions}
              value={watch("buildingId") ?? ""}
              onValueChangeSync={(value) => setValue("buildingId", value || undefined)}
              disabled={readOnly}
            />
          </div>
          <Input
            label={t("rooms.form.nameLabel")}
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Input
            label={t("rooms.form.codeLabel")}
            error={errors.code?.message}
            readOnly
            {...register("code")}
          />
          <Input
            label={t("rooms.form.floorLabel")}
            type="number"
            disabled={readOnly}
            {...register("floor", { valueAsNumber: true })}
          />
          <Input
            label={t("rooms.form.areaLabel")}
            type="number"
            step="any"
            disabled={readOnly}
            {...register("areaM2", { valueAsNumber: true })}
          />
          <Input
            label={t("rooms.form.capacityLabel")}
            type="number"
            min={1}
            error={errors.capacity?.message}
            disabled={readOnly}
            {...register("capacity", { valueAsNumber: true })}
          />
          <Input
            label={t("rooms.form.monthlyRentLabel")}
            type="number"
            min={0}
            error={errors.monthlyRent?.message}
            disabled={readOnly}
            {...register("monthlyRent", { valueAsNumber: true })}
          />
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
              setValue("status", value as RoomEditFormValues["status"])
            }
            disabled={readOnly}
          />
          <Select
            label={t("rooms.form.visibilityLabel")}
            options={[
              { value: "PRIVATE", label: t("rooms.visibility.PRIVATE") },
              { value: "PUBLIC", label: t("rooms.visibility.PUBLIC") },
            ]}
            value={watch("publicVisibility")}
            onValueChangeSync={(value) =>
              setValue("publicVisibility", value as RoomEditFormValues["publicVisibility"])
            }
            disabled={readOnly}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        {readOnly ? (
          <Button
            type="button"
            onClick={() => router.push(`/rooms/${roomId}/edit?propertyId=${propertyId}`)}
          >
            {t("common.edit")}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/rooms/${roomId}?propertyId=${propertyId}`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              {t("common.update")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
