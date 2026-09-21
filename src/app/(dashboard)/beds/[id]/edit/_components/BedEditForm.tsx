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
import { useGetBedById, useUpdateBed } from "@/api/endpoints/beds";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetRooms, useGetRoomById } from "@/api/endpoints/rooms";
import { useGetApartmentById } from "@/api/endpoints/apartments";
import { bedEditSchema, type BedEditFormValues } from "@/lib/validations/bed";
import type { BedEditFormProps } from "../_types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function BedEditForm({ bedId, mode = "edit" }: BedEditFormProps) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const isViewMode = mode === "view";
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedApartmentId, setSelectedApartmentId] = useState("");
  const [roomIdFromBed, setRoomIdFromBed] = useState<string | null>(null);
  const [apartmentIdFromRoom, setApartmentIdFromRoom] = useState<string | null>(null);

  const { data: bedData, isLoading: isLoadingBed } = useGetBedById(bedId);

  // Fetch room to get apartment_id
  const { data: roomData, isLoading: isLoadingRoom } = useGetRoomById(roomIdFromBed || "", {
    query: { enabled: !!roomIdFromBed },
  });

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
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 100,
    filters: selectedApartmentId
      ? `deleted_at==null,apartment_id==${selectedApartmentId}`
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
  } = useForm<BedEditFormValues>({
    resolver: zodResolver(bedEditSchema),
  });

  const watchBuildingId = watch("buildingId");
  const watchApartmentId = watch("apartmentId");

  // Step 1: Load bed data and get room_id
  useEffect(() => {
    if (bedData?.data?.room_id) {
      setRoomIdFromBed(bedData.data.room_id);
    }
  }, [bedData]);

  // Step 2: Load room data and get apartment_id
  useEffect(() => {
    if (roomData?.data?.apartment_id) {
      setApartmentIdFromRoom(roomData.data.apartment_id);
    }
  }, [roomData]);

  // Step 3: Load apartment data and get building_id, then populate form
  useEffect(() => {
    if (bedData?.data && roomData?.data && apartmentData?.data) {
      const buildingId = apartmentData.data.building_id;
      const apartmentId = roomData.data.apartment_id;

      // Set selected IDs first to load dependent dropdowns
      setSelectedBuildingId(buildingId);
      setSelectedApartmentId(apartmentId);

      reset({
        buildingId,
        apartmentId,
        roomId: bedData.data.room_id,
        name: bedData.data.name,
        code: bedData.data.code,
        status: bedData.data.status as "active" | "inactive",
      });
    }
  }, [bedData, roomData, apartmentData, reset]);

  // Handle building change
  useEffect(() => {
    if (watchBuildingId && watchBuildingId !== selectedBuildingId) {
      setSelectedBuildingId(watchBuildingId);
      setValue("apartmentId", "");
      setValue("roomId", "");
    }
  }, [watchBuildingId, selectedBuildingId, setValue]);

  // Handle apartment change
  useEffect(() => {
    if (watchApartmentId && watchApartmentId !== selectedApartmentId) {
      setSelectedApartmentId(watchApartmentId);
      setValue("roomId", "");
    }
  }, [watchApartmentId, selectedApartmentId, setValue]);

  const updateBedMutation = useUpdateBed({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật giường thành công");
        await invalidate.resource("beds", bedId);
        router.push(`/beds/${bedId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật giường");
      },
    },
  });

  const onSubmit = async (values: BedEditFormValues) => {
    updateBedMutation.mutate({
      id: bedId,
      data: {
        room_id: values.roomId,
        name: values.name,
        code: values.code,
        status: values.status,
      },
    });
  };

  if (isLoadingBed || isLoadingRoom || isLoadingApartment) {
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

  const roomOptions = [
    { value: "", label: selectedApartmentId ? "Chọn phòng" : "Chọn căn hộ trước" },
    ...(roomsData?.data?.rows || []).map((room) => ({
      value: room.id,
      label: `${room.name} (${room.code})`,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin giường</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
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
                value={watchApartmentId}
                onValueChangeSync={(v) => setValue("apartmentId", v)}
                error={errors.apartmentId?.message}
                required
                disabled={isViewMode || !selectedBuildingId}
              />
            </div>
            <div className="sm:col-span-2">
              <Select
                label="Phòng *"
                options={roomOptions}
                value={watch("roomId")}
                onValueChangeSync={(v) => setValue("roomId", v)}
                error={errors.roomId?.message}
                required
                disabled={isViewMode || !selectedApartmentId}
              />
            </div>
            <Input
              label="Tên giường *"
              placeholder="Giường 1"
              error={errors.name?.message}
              required
              disabled={isViewMode}
              {...register("name")}
            />
            <Input
              label="Mã giường *"
              placeholder="A101-1"
              error={errors.code?.message}
              required
              disabled={isViewMode}
              {...register("code")}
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
              disabled={isViewMode}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {isViewMode ? (
          <Button type="button" onClick={() => router.push(`/beds/${bedId}/edit`)}>
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/beds/${bedId}`)}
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
