"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetRoomById, useUpdateRoom } from "@/api/endpoints/room";
import { useGetBuildings } from "@/api/endpoints/building";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { roomEditSchema, type RoomEditFormValues } from "@/lib/validations/room";
import type { RoomEditFormProps } from "../_types";
export function RoomEditForm({ roomId, mode = "edit" }: RoomEditFormProps) {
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
  const form = useForm<RoomEditFormValues>({ resolver: zodResolver(roomEditSchema) });
  const mutation = useUpdateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật phòng thành công");
        await invalidate.resource("rooms", roomId);
        router.push(`/rooms/${roomId}?propertyId=${propertyId}`);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể cập nhật phòng"),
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
    { value: "", label: "Không gắn tòa nhà" },
    ...(buildingsData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin phòng</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Select
              label="Tòa nhà"
              options={buildingOptions}
              value={watch("buildingId") ?? ""}
              onValueChangeSync={(value) => setValue("buildingId", value || undefined)}
              disabled={readOnly}
            />
          </div>
          <Input
            label="Tên phòng *"
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Input
            label="Mã phòng do hệ thống cấp"
            error={errors.code?.message}
            readOnly
            {...register("code")}
          />
          <Input
            label="Tầng"
            type="number"
            disabled={readOnly}
            {...register("floor", { valueAsNumber: true })}
          />
          <Input
            label="Diện tích (m²)"
            type="number"
            step="any"
            disabled={readOnly}
            {...register("areaM2", { valueAsNumber: true })}
          />
          <Input
            label="Sức chứa"
            type="number"
            min={1}
            error={errors.capacity?.message}
            disabled={readOnly}
            {...register("capacity", { valueAsNumber: true })}
          />
          <Input
            label="Giá thuê tháng"
            type="number"
            min={0}
            error={errors.monthlyRent?.message}
            disabled={readOnly}
            {...register("monthlyRent", { valueAsNumber: true })}
          />
          <Select
            label="Trạng thái"
            options={[
              { value: "VACANT", label: "Trống" },
              { value: "RESERVED", label: "Đã giữ" },
              { value: "OCCUPIED", label: "Đang thuê" },
              { value: "MAINTENANCE", label: "Bảo trì" },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as RoomEditFormValues["status"])
            }
            disabled={readOnly}
          />
          <Select
            label="Hiển thị"
            options={[
              { value: "PRIVATE", label: "Riêng tư" },
              { value: "PUBLIC", label: "Công khai" },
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
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/rooms/${roomId}?propertyId=${propertyId}`)}
            >
              Hủy
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              Cập nhật
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
