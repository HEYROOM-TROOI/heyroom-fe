"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateProperty } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import {
  propertyCreateSchema,
  type PropertyCreateFormValues,
} from "@/lib/validations/property";

export function PropertyForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const form = useForm<PropertyCreateFormValues>({
    resolver: zodResolver(propertyCreateSchema),
    defaultValues: { propertyType: "HOUSE", status: "ACTIVE" },
  });
  const mutation = useCreateProperty({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo tài sản thành công");
        await invalidate.resource("property");
        router.push("/properties");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo tài sản"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: PropertyCreateFormValues) =>
    mutation.mutate({
      data: {
        name: values.name,
        property_type: values.propertyType,
        address_line: values.addressLine,
        city: values.city,
        district: values.district ?? null,
        ward: values.ward ?? null,
        latitude: values.latitude ?? null,
        longitude: values.longitude ?? null,
        status: values.status,
      },
    });
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin tài sản</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Tên tài sản *" error={errors.name?.message} {...register("name")} />
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            Mã tài sản và ID kỹ thuật sẽ được hệ thống tự sinh sau khi tạo.
          </div>
          <Select
            label="Loại tài sản"
            options={[
              { value: "HOUSE", label: "Nhà trọ" },
              { value: "MINI_APARTMENT", label: "Căn hộ mini" },
              { value: "DORM", label: "Ký túc xá" },
              { value: "OTHER", label: "Khác" },
            ]}
            value={watch("propertyType")}
            onValueChangeSync={(value) =>
              setValue("propertyType", value as PropertyCreateFormValues["propertyType"])
            }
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
              setValue("status", value as PropertyCreateFormValues["status"])
            }
          />
          <Input
            className="sm:col-span-2"
            label="Địa chỉ *"
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />
          <Input label="Thành phố *" error={errors.city?.message} {...register("city")} />
          <Input label="Quận / huyện" {...register("district")} />
          <Input label="Phường / xã" {...register("ward")} />
          <Input
            label="Vĩ độ"
            type="number"
            step="any"
            {...register("latitude", { valueAsNumber: true })}
          />
          <Input
            label="Kinh độ"
            type="number"
            step="any"
            {...register("longitude", { valueAsNumber: true })}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/properties")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Tạo tài sản
        </Button>
      </div>
    </form>
  );
}
