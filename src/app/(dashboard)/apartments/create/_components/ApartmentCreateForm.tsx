"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCreateApartment } from "@/api/endpoints/apartments";
import { useGetBuildings } from "@/api/endpoints/buildings";
import {
  apartmentCreateSchema,
  type ApartmentCreateFormValues,
} from "@/lib/validations/apartment";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function ApartmentCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApartmentCreateFormValues>({
    resolver: zodResolver(apartmentCreateSchema),
    defaultValues: {
      status: "active",
    },
  });

  const watchBuildingId = watch("buildingId");

  useEffect(() => {
    if (watchBuildingId) {
      setValue("buildingId", watchBuildingId);
    }
  }, [watchBuildingId, setValue]);

  const createApartmentMutation = useCreateApartment({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo căn hộ thành công");
        await invalidate.resource("apartments");
        router.push("/apartments");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo căn hộ");
      },
    },
  });

  const onSubmit = async (values: ApartmentCreateFormValues) => {
    createApartmentMutation.mutate({
      data: {
        building_id: values.buildingId,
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin căn hộ</CardTitle>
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
            <Input
              label="Tên căn hộ *"
              placeholder="Căn hộ 101"
              error={errors.name?.message}
              required
              {...register("name")}
            />
            <Input
              label="Mã căn hộ *"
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
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/apartments")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Tạo căn hộ
        </Button>
      </div>
    </form>
  );
}
