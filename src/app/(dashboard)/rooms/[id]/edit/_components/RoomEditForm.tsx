"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useGetRoomById, useUpdateRoom } from "@/api/endpoints/rooms";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments, useGetApartmentById } from "@/api/endpoints/apartments";
import { roomEditSchema, type RoomEditFormValues } from "@/lib/validations/room";
import type { RoomEditFormProps } from "../_types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function RoomEditForm({ roomId, mode = "edit" }: RoomEditFormProps) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const isViewMode = mode === "view";
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [apartmentIdFromRoom, setApartmentIdFromRoom] = useState<string | null>(null);

  const { data: roomData, isLoading: isLoadingRoom } = useGetRoomById(roomId);

  // Fetch apartment to get building_id
  const { data: apartmentData, isLoading: isLoadingApartment } = useGetApartmentById(
    apartmentIdFromRoom || "",
    {
      query: { enabled: !!apartmentIdFromRoom },
    },
  );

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
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RoomEditFormValues>({
    resolver: zodResolver(roomEditSchema),
  });

  const watchBuildingId = watch("buildingId");

  // Step 1: Load room data and get apartment_id
  useEffect(() => {
    if (roomData?.data?.apartment_id) {
      setApartmentIdFromRoom(roomData.data.apartment_id);
    }
  }, [roomData]);

  // Step 2: Load apartment data and get building_id, then populate form
  useEffect(() => {
    if (roomData?.data && apartmentData?.data) {
      const buildingId = apartmentData.data.building_id;

      // Set selected building ID first to load apartments
      setSelectedBuildingId(buildingId);

      reset({
        buildingId,
        apartmentId: roomData.data.apartment_id,
        name: roomData.data.name,
        code: roomData.data.code,
        floor: roomData.data.floor || undefined,
        status: roomData.data.status as "active" | "inactive",
      });
    }
  }, [roomData, apartmentData, reset]);

  // Handle building change
  useEffect(() => {
    if (watchBuildingId && watchBuildingId !== selectedBuildingId) {
      setSelectedBuildingId(watchBuildingId);
      setValue("apartmentId", "");
    }
  }, [watchBuildingId, selectedBuildingId, setValue]);

  const updateRoomMutation = useUpdateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật phòng thành công");
        await invalidate.resource("rooms", roomId);
        router.push(`/rooms/${roomId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật phòng");
      },
    },
  });

  const onSubmit = async (values: RoomEditFormValues) => {
    updateRoomMutation.mutate({
      id: roomId,
      data: {
        apartment_id: values.apartmentId,
        name: values.name,
        code: values.code,
        floor: values.floor,
        status: values.status,
      },
    });
  };

  if (isLoadingRoom || isLoadingApartment) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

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
                disabled={isViewMode}
              />
            </div>
            <div className="sm:col-span-2">
              <Select
                label="Căn hộ *"
                options={apartmentOptions}
                value={watch("apartmentId")}
                onValueChangeSync={(v) => setValue("apartmentId", v)}
                error={errors.apartmentId?.message}
                required
                disabled={isViewMode || !selectedBuildingId}
              />
            </div>
            <Input
              label="Tên phòng *"
              placeholder="Phòng 101"
              error={errors.name?.message}
              required
              disabled={isViewMode}
              {...register("name")}
            />
            <Input
              label="Mã phòng *"
              placeholder="A101"
              error={errors.code?.message}
              required
              disabled={isViewMode}
              {...register("code")}
            />
            <Input
              label="Tầng"
              type="number"
              placeholder="1"
              error={errors.floor?.message}
              disabled={isViewMode}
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
              disabled={isViewMode}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {isViewMode ? (
          <Button type="button" onClick={() => router.push(`/rooms/${roomId}/edit`)}>
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/rooms/${roomId}`)}
            >
              Hủy
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Cập nhật
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
