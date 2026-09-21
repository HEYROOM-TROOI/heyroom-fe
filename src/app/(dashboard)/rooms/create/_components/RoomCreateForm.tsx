"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCreateRoom } from "@/api/endpoints/rooms";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { roomCreateSchema, type RoomCreateFormValues } from "@/lib/validations/room";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function RoomCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const [selectedBuildingId, setSelectedBuildingId] = useState("");

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });
  const { data: apartmentsData } = useGetApartments({
    page: 1,
    pageSize: 100,
    filters: selectedBuildingId
      ? `deleted_at==null,building_id==${selectedBuildingId}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RoomCreateFormValues>({
    resolver: zodResolver(roomCreateSchema),
    defaultValues: {
      status: "active",
    },
  });

  const watchBuildingId = watch("buildingId");

  useEffect(() => {
    setSelectedBuildingId(watchBuildingId);
    if (watchBuildingId) {
      setValue("apartmentId", "");
    }
  }, [watchBuildingId, setValue]);

  const createRoomMutation = useCreateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo phòng thành công");
        await invalidate.resource("rooms");
        router.push("/rooms");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo phòng");
      },
    },
  });

  const onSubmit = async (values: RoomCreateFormValues) => {
    createRoomMutation.mutate({
      data: {
        apartment_id: values.apartmentId,
        name: values.name,
        code: values.code,
        floor: values.floor,
        status: values.status,
      },
    });
  };

  const buildingOptions = [
    { value: "", label: "Chọn tòa nhà" },
    ...(buildingsData?.data?.rows || []).map((building) => ({
      value: building.id,
      label: `${building.name} (${building.code})`,
    })),
  ];

  const apartmentOptions = [
    { value: "", label: selectedBuildingId ? "Chọn căn hộ" : "Chọn tòa nhà trước" },
    ...(apartmentsData?.data?.rows || []).map((apartment) => ({
      value: apartment.id,
      label: `${apartment.name} (${apartment.code})`,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin phòng</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Select
                label="Tòa nhà *"
                options={buildingOptions}
                value={watchBuildingId}
                onValueChangeSync={(v) => setValue("buildingId", v)}
                error={errors.buildingId?.message}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Select
                label="Căn hộ *"
                options={apartmentOptions}
                value={watch("apartmentId")}
                onValueChangeSync={(v) => setValue("apartmentId", v)}
                error={errors.apartmentId?.message}
                disabled={!selectedBuildingId}
                required
              />
            </div>
            <Input
              label="Tên phòng *"
              placeholder="Phòng 101"
              error={errors.name?.message}
              required
              {...register("name")}
            />
            <Input
              label="Mã phòng *"
              placeholder="A101"
              error={errors.code?.message}
              required
              {...register("code")}
            />
            <Input
              label="Tầng"
              type="number"
              placeholder="1"
              error={errors.floor?.message}
              {...register("floor", { valueAsNumber: true })}
            />
            <Select
              label="Trạng thái *"
              options={[
                { value: "active", label: "Hoạt động" },
                { value: "inactive", label: "Không hoạt động" },
              ]}
              value={watch("status")}
              onValueChangeSync={(v) => setValue("status", v as "active" | "inactive")}
              error={errors.status?.message}
              required
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/rooms")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Tạo phòng
        </Button>
      </div>
    </form>
  );
}
