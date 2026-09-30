"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBuilding } from "@/api/endpoints/building";
import { useGetProperties } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  buildingCreateSchema,
  type BuildingCreateFormValues,
} from "@/lib/validations/building";
export function BuildingCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
  });
  const form = useForm<BuildingCreateFormValues>({
    resolver: zodResolver(buildingCreateSchema),
    defaultValues: { status: "ACTIVE" },
  });
  const mutation = useCreateBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo tòa nhà thành công");
        await invalidate.resource("buildings");
        router.push("/buildings");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo tòa nhà"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const propertyOptions = [
    { value: "", label: "Chọn tài sản" },
    ...(propertiesData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
  const submit = (values: BuildingCreateFormValues) =>
    mutation.mutate({
      data: {
        property_id: values.propertyId,
        name: values.name,
        floor_count: values.floorCount ?? null,
        address_override: values.addressOverride ?? null,
        status: values.status,
      },
    });
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin tòa nhà</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Select
              label="Tài sản *"
              options={propertyOptions}
              value={watch("propertyId")}
              onValueChangeSync={(value) => setValue("propertyId", value)}
              error={errors.propertyId?.message}
              required
            />
          </div>
          <Input label="Tên tòa nhà *" error={errors.name?.message} {...register("name")} />
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            Mã tòa nhà và ID kỹ thuật sẽ được hệ thống tự sinh sau khi tạo.
          </p>
          <Input
            label="Số tầng"
            type="number"
            error={errors.floorCount?.message}
            {...register("floorCount", { valueAsNumber: true })}
          />
          <Input
            className="sm:col-span-2"
            label="Địa chỉ ghi đè"
            error={errors.addressOverride?.message}
            {...register("addressOverride")}
          />
          <Select
            label="Trạng thái"
            options={[
              { value: "ACTIVE", label: "Hoạt động" },
              { value: "INACTIVE", label: "Tạm dừng" },
              { value: "ARCHIVED", label: "Lưu trữ" },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as BuildingCreateFormValues["status"])
            }
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/buildings")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Tạo tòa nhà
        </Button>
      </div>
    </form>
  );
}
