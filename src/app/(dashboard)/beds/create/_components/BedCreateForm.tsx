"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCreateBed } from "@/api/endpoints/beds";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetRooms } from "@/api/endpoints/rooms";
import { bedCreateSchema, type BedCreateFormValues } from "@/lib/validations/bed";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function BedCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedApartmentId, setSelectedApartmentId] = useState("");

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
    formState: { errors, isSubmitting },
  } = useForm<BedCreateFormValues>({
    resolver: zodResolver(bedCreateSchema),
    defaultValues: {
      status: "active",
    },
  });

  const watchBuildingId = watch("buildingId");
  const watchApartmentId = watch("apartmentId");

  useEffect(() => {
    setSelectedBuildingId(watchBuildingId);
    if (watchBuildingId) {
      setValue("apartmentId", "");
      setValue("roomId", "");
    }
  }, [watchBuildingId, setValue]);

  useEffect(() => {
    setSelectedApartmentId(watchApartmentId);
    if (watchApartmentId) {
      setValue("roomId", "");
    }
  }, [watchApartmentId, setValue]);

  const createBedMutation = useCreateBed({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo giường thành công");
        await invalidate.resource("beds");
        router.push("/beds");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo giường");
      },
    },
  });

  const onSubmit = async (values: BedCreateFormValues) => {
    createBedMutation.mutate({
      data: {
        room_id: values.roomId,
        name: values.name,
        code: values.code,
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
              />
            </div>
            <div className="sm:col-span-2">
              <Select
                label="Căn hộ *"
                options={apartmentOptions}
                value={watchApartmentId}
                onValueChangeSync={(v) => setValue("apartmentId", v)}
                error={errors.apartmentId?.message}
                disabled={!selectedBuildingId}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Select
                label="Phòng *"
                options={roomOptions}
                value={watch("roomId")}
                onValueChangeSync={(v) => setValue("roomId", v)}
                error={errors.roomId?.message}
                disabled={!selectedApartmentId}
                required
              />
            </div>
            <Input
              label="Tên giường *"
              placeholder="Giường 1"
              error={errors.name?.message}
              required
              {...register("name")}
            />
            <Input
              label="Mã giường *"
              placeholder="A101-1"
              error={errors.code?.message}
              required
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
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/beds")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Tạo giường
        </Button>
      </div>
    </form>
  );
}
