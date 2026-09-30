"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateRoom } from "@/api/endpoints/room";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetBuildings } from "@/api/endpoints/building";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { roomCreateSchema, type RoomCreateFormValues } from "@/lib/validations/room";
export function RoomCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const form = useForm<RoomCreateFormValues>({
    resolver: zodResolver(roomCreateSchema),
    defaultValues: {
      status: "VACANT",
      publicVisibility: "PRIVATE",
      capacity: 1,
      monthlyRent: 0,
    },
  });
  const propertyId = form.watch("propertyId");
  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
  });
  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    property_id: propertyId,
    sortField: "name",
    sortOrder: "asc",
  });
  const mutation = useCreateRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo phòng thành công");
        await invalidate.resource("rooms");
        router.push("/rooms");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo phòng"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: RoomCreateFormValues) =>
    mutation.mutate({
      data: {
        property_id: values.propertyId,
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
  const propertyOptions = [
    { value: "", label: "Chọn tài sản" },
    ...(propertiesData?.data?.rows ?? []).map((item) => ({
      value: item.id,
      label: `${item.name} (${item.code})`,
    })),
  ];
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
          <div>
            <Select
              label="Tài sản *"
              options={propertyOptions}
              value={propertyId}
              onValueChangeSync={(value) => {
                setValue("propertyId", value);
                setValue("buildingId", undefined);
              }}
              error={errors.propertyId?.message}
              required
            />
          </div>
          <div>
            <Select
              label="Tòa nhà"
              options={buildingOptions}
              value={watch("buildingId") ?? ""}
              onValueChangeSync={(value) => setValue("buildingId", value || undefined)}
              disabled={!propertyId}
            />
          </div>
          <Input label="Tên phòng *" error={errors.name?.message} {...register("name")} />
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            Mã phòng và ID kỹ thuật sẽ được hệ thống tự sinh sau khi tạo.
          </p>
          <Input label="Tầng" type="number" {...register("floor", { valueAsNumber: true })} />
          <Input
            label="Diện tích (m²)"
            type="number"
            step="any"
            {...register("areaM2", { valueAsNumber: true })}
          />
          <Input
            label="Sức chứa"
            type="number"
            min={1}
            error={errors.capacity?.message}
            {...register("capacity", { valueAsNumber: true })}
          />
          <Input
            label="Giá thuê tháng"
            type="number"
            min={0}
            error={errors.monthlyRent?.message}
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
              setValue("status", value as RoomCreateFormValues["status"])
            }
          />
          <Select
            label="Hiển thị"
            options={[
              { value: "PRIVATE", label: "Riêng tư" },
              { value: "PUBLIC", label: "Công khai" },
            ]}
            value={watch("publicVisibility")}
            onValueChangeSync={(value) =>
              setValue("publicVisibility", value as RoomCreateFormValues["publicVisibility"])
            }
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/rooms")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Tạo phòng
        </Button>
      </div>
    </form>
  );
}
