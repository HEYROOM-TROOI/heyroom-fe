"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useCreateBuilding } from "@/api/endpoints/buildings";
import {
  buildingCreateSchema,
  type BuildingCreateFormValues,
} from "@/lib/validations/building";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export function BuildingCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BuildingCreateFormValues>({
    resolver: zodResolver(buildingCreateSchema),
    defaultValues: {
      status: "active",
    },
  });

  const createBuildingMutation = useCreateBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo tòa nhà thành công");
        await invalidate.resource("buildings");
        router.push("/buildings");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo tòa nhà");
      },
    },
  });

  const onSubmit = async (values: BuildingCreateFormValues) => {
    createBuildingMutation.mutate({
      data: {
        name: values.name,
        code: values.code,
        address: values.address,
        description: values.description,
        status: values.status,
      },
    });
  };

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
              {...register("name")}
            />
            <Input
              label="Mã tòa nhà *"
              placeholder="TOA-A"
              error={errors.code?.message}
              required
              {...register("code")}
            />
            <div className="sm:col-span-2">
              <Input
                label="Địa chỉ"
                placeholder="123 Đường ABC, Quận 1, TP.HCM"
                error={errors.address?.message}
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
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Mô tả"
                placeholder="Mô tả về tòa nhà..."
                error={errors.description?.message}
                {...register("description")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/buildings")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Tạo tòa nhà
        </Button>
      </div>
    </form>
  );
}
