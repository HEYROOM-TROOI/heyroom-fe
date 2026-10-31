"use client";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBed } from "@/api/endpoints/bed";
import { useGetRooms } from "@/api/endpoints/room";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { createBedCreateSchema, type BedCreateFormValues } from "@/lib/validations/bed";
export function BedCreateForm() {
  const t = useTranslations("rooms");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 100,
    sortField: "name",
    sortOrder: "asc",
  });
  const form = useForm<BedCreateFormValues>({
    resolver: zodResolver(createBedCreateSchema(locale)),
    defaultValues: { status: "AVAILABLE" },
  });
  const mutation = useCreateBed({
    mutation: {
      onSuccess: async () => {
        toast.success(t("beds.create.createSuccess"));
        await invalidate.resource("beds");
        router.push("/beds");
      },
      onError: (error: unknown) => toast.apiError(error, t("beds.create.createError")),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: BedCreateFormValues) =>
    mutation.mutate({
      data: {
        room_id: values.roomId,
        name: values.name,
        status: values.status,
      },
    });
  const roomOptions = [
    { value: "", label: t("beds.form.selectRoomOption") },
    ...(roomsData?.data?.rows ?? [])
      .filter(
        (room) => room.capacity > 1 && (room.occupancy?.active_beds ?? 0) < room.capacity,
      )
      .map((item) => ({
        value: item.id,
        label: t("beds.form.roomAvailableOption", {
          name: item.name,
          code: item.code,
          count: item.capacity - (item.occupancy?.active_beds ?? 0),
        }),
      })),
  ];
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("beds.form.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Select
              label={t("beds.form.roomLabel")}
              options={roomOptions}
              value={watch("roomId")}
              onValueChangeSync={(value) => setValue("roomId", value)}
              error={errors.roomId?.message}
              required
            />
          </div>
          <Input
            label={t("beds.form.nameLabel")}
            error={errors.name?.message}
            {...register("name")}
          />
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            {t("beds.form.autoCodeHint")}
          </p>
          <Select
            label={t("beds.form.statusLabel")}
            options={[
              { value: "AVAILABLE", label: t("beds.status.AVAILABLE") },
              { value: "RESERVED", label: t("beds.status.RESERVED") },
              { value: "OCCUPIED", label: t("beds.status.OCCUPIED") },
              { value: "MAINTENANCE", label: t("beds.status.MAINTENANCE") },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as BedCreateFormValues["status"])
            }
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/beds")}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          {t("beds.create.submit")}
        </Button>
      </div>
    </form>
  );
}
