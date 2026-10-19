"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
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
        toast.success("Tạo phòng thành công");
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
          <CardTitle>Thông tin phòng</CardTitle>
          <p className="text-sm text-slate-500">
            Phòng mới sẽ được thêm trực tiếp vào nơi cho thuê đang xem.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input
            className="sm:col-span-2"
            label="Tên phòng *"
            error={errors.name?.message}
            {...register("name")}
          />
          <Controller
            control={control}
            name="floor"
            render={({ field }) => (
              <FormattedNumberInput
                label="Tầng *"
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
                label="Diện tích *"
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
                label="Sức chứa *"
                value={field.value}
                onValueChange={field.onChange}
                min={1}
                max={100}
                step={1}
                suffix="người"
                error={errors.capacity?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="monthlyRent"
            render={({ field }) => (
              <FormattedNumberInput
                label="Giá thuê / tháng *"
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
                label="Trạng thái"
                options={[
                  { value: "VACANT", label: "Còn trống" },
                  { value: "RESERVED", label: "Đã giữ" },
                  { value: "OCCUPIED", label: "Đang thuê" },
                  { value: "MAINTENANCE", label: "Bảo trì" },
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
                label="Hiển thị"
                options={[
                  { value: "PRIVATE", label: "Riêng tư" },
                  { value: "PUBLIC", label: "Công khai" },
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
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Tạo phòng
        </Button>
      </div>
    </form>
  );
}
