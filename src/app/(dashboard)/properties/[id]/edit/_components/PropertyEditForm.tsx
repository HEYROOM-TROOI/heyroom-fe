"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetPropertyById, useUpdateProperty } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { propertyEditSchema, type PropertyEditFormValues } from "@/lib/validations/property";

export function PropertyEditForm({
  propertyId,
  mode = "edit",
}: {
  propertyId: string;
  mode?: "view" | "edit";
}) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const { data, isLoading } = useGetPropertyById(propertyId);
  const form = useForm<PropertyEditFormValues>({ resolver: zodResolver(propertyEditSchema) });
  const mutation = useUpdateProperty({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật tài sản thành công");
        await invalidate.resource("property", propertyId);
        router.push(`/properties/${propertyId}`);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể cập nhật tài sản"),
    },
  });
  useEffect(() => {
    const property = data?.data;
    if (property)
      form.reset({
        name: property.name,
        code: property.code,
        propertyType: property.property_type,
        addressLine: property.address_line,
        city: property.city,
        district: property.district,
        ward: property.ward,
        latitude: property.latitude,
        longitude: property.longitude,
        status: property.status,
      });
  }, [data, form]);
  if (isLoading)
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: PropertyEditFormValues) =>
    mutation.mutate({
      id: propertyId,
      data: {
        name: values.name,
        code: values.code,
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
          <Input
            label="Tên tài sản *"
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Input
            label="Mã tài sản *"
            error={errors.code?.message}
            disabled={readOnly}
            {...register("code")}
          />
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
              setValue("propertyType", value as PropertyEditFormValues["propertyType"])
            }
            disabled={readOnly}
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
              setValue("status", value as PropertyEditFormValues["status"])
            }
            disabled={readOnly}
          />
          <Input
            className="sm:col-span-2"
            label="Địa chỉ *"
            error={errors.addressLine?.message}
            disabled={readOnly}
            {...register("addressLine")}
          />
          <Input
            label="Thành phố *"
            error={errors.city?.message}
            disabled={readOnly}
            {...register("city")}
          />
          <Input label="Quận / huyện" disabled={readOnly} {...register("district")} />
          <Input label="Phường / xã" disabled={readOnly} {...register("ward")} />
          <Input
            label="Vĩ độ"
            type="number"
            step="any"
            disabled={readOnly}
            {...register("latitude", { valueAsNumber: true })}
          />
          <Input
            label="Kinh độ"
            type="number"
            step="any"
            disabled={readOnly}
            {...register("longitude", { valueAsNumber: true })}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        {readOnly ? (
          <Button type="button" onClick={() => router.push(`/properties/${propertyId}/edit`)}>
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/properties/${propertyId}`)}
            >
              Hủy
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              Cập nhật
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
