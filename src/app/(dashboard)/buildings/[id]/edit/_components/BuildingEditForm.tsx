"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useGetBuildingById, useUpdateBuilding } from "@/api/endpoints/buildings";
import { buildingEditSchema, type BuildingEditFormValues } from "@/lib/validations/building";
import type { BuildingEditFormProps } from "../_types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function BuildingEditForm({ buildingId, mode = "edit" }: BuildingEditFormProps) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const isViewMode = mode === "view";

  const { data: buildingData, isLoading: isLoadingBuilding } = useGetBuildingById(buildingId);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BuildingEditFormValues>({
    resolver: zodResolver(buildingEditSchema),
  });

  const updateBuildingMutation = useUpdateBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật tòa nhà thành công");
        await invalidate.resource("buildings", buildingId);
        router.push(`/buildings/${buildingId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật tòa nhà");
      },
    },
  });

  useEffect(() => {
    if (buildingData?.data) {
      reset({
        name: buildingData.data.name,
        code: buildingData.data.code,
        address: buildingData.data.address || "",
        description: buildingData.data.description || "",
        status: buildingData.data.status as "active" | "inactive",
      });
    }
  }, [buildingData, reset]);

  const onSubmit = async (values: BuildingEditFormValues) => {
    updateBuildingMutation.mutate({
      id: buildingId,
      data: {
        name: values.name,
        code: values.code,
        address: values.address,
        description: values.description,
        status: values.status,
      },
    });
  };

  if (isLoadingBuilding) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin tòa nhà</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Tên tòa nhà *"
              placeholder="Tòa A"
              error={errors.name?.message}
              required
              disabled={isViewMode}
              {...register("name")}
            />
            <Input
              label="Mã tòa nhà *"
              placeholder="TOA-A"
              error={errors.code?.message}
              required
              disabled={isViewMode}
              {...register("code")}
            />
            <div className="sm:col-span-2">
              <Input
                label="Địa chỉ"
                placeholder="123 Đường ABC, Quận 1, TP.HCM"
                error={errors.address?.message}
                disabled={isViewMode}
                {...register("address")}
              />
            </div>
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
            <div className="sm:col-span-2">
              <Textarea
                label="Mô tả"
                placeholder="Mô tả về tòa nhà..."
                error={errors.description?.message}
                disabled={isViewMode}
                {...register("description")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {isViewMode ? (
          <Button type="button" onClick={() => router.push(`/buildings/${buildingId}/edit`)}>
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/buildings/${buildingId}`)}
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
