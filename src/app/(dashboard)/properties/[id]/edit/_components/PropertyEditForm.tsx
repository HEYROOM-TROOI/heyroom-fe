"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetPropertyById, useUpdateProperty } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { PropertyLocationPicker } from "@/components/properties/PropertyLocationPicker";
import { useAddressKitCommunes, useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { propertyEditSchema, type PropertyEditFormValues } from "@/lib/validations/property";
import type { PropertyResponseData } from "@/api/models";

export function PropertyEditForm({
  propertyId,
  mode = "edit",
}: {
  propertyId: string;
  mode?: "view" | "edit";
}) {
  const { data, isLoading } = useGetPropertyById(propertyId);
  const property = data?.data;
  if (isLoading || !property)
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  return (
    <PropertyEditFormContent
      key={property.id}
      propertyId={propertyId}
      mode={mode}
      property={property}
    />
  );
}

function PropertyEditFormContent({
  propertyId,
  mode,
  property,
}: {
  propertyId: string;
  mode: "view" | "edit";
  property: PropertyResponseData;
}) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const form = useForm<PropertyEditFormValues>({
    resolver: zodResolver(propertyEditSchema),
    defaultValues: {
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
    },
  });
  const { control, setValue } = form;
  const city = useWatch({ control, name: "city" });
  const ward = useWatch({ control, name: "ward" });
  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });
  const provincesQuery = useAddressKitProvinces();
  const provinceCode =
    provincesQuery.data?.find((province) => province.name === city)?.code ?? "";
  const communesQuery = useAddressKitCommunes(provinceCode);
  const communeCode = communesQuery.data?.find((commune) => commune.name === ward)?.code ?? "";
  const provinceOptions = (provincesQuery.data ?? []).map((province) => ({
    value: province.code,
    label: province.name,
  }));
  const communeOptions = (communesQuery.data ?? []).map((commune) => ({
    value: commune.code,
    label: commune.name,
  }));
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
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: PropertyEditFormValues) =>
    mutation.mutate({
      id: propertyId,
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
          <Input
            containerClassName="sm:col-span-2"
            label="Tên nơi cho thuê *"
            placeholder="Ví dụ: Nhà trọ An Nhiên"
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Controller
            control={control}
            name="city"
            render={() => (
              <SearchableSelect
                label="Tỉnh / thành phố"
                required
                options={provinceOptions}
                value={provinceCode}
                onValueChange={(value) => {
                  const province = provincesQuery.data?.find((item) => item.code === value);
                  setValue("city", province?.name ?? "", {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                  setValue("district", "", { shouldDirty: true });
                  setValue("ward", "", { shouldDirty: true });
                }}
                placeholder="Chọn tỉnh / thành phố"
                searchPlaceholder="Tìm tỉnh / thành phố..."
                emptyText="Không có kết quả"
                isLoading={provincesQuery.isLoading}
                error={errors.city?.message}
                disabled={readOnly}
                clearable={false}
              />
            )}
          />
          <Controller
            control={control}
            name="ward"
            render={() => (
              <SearchableSelect
                label="Phường / xã"
                options={communeOptions}
                value={communeCode}
                onValueChange={(value) => {
                  const commune = communesQuery.data?.find((item) => item.code === value);
                  setValue("ward", commune?.name ?? "", {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                }}
                placeholder={provinceCode ? "Chọn phường / xã" : "Chọn tỉnh / thành phố trước"}
                searchPlaceholder="Tìm phường / xã..."
                emptyText="Không có kết quả"
                isLoading={communesQuery.isLoading}
                error={errors.ward?.message}
                disabled={readOnly || !provinceCode}
                clearable={false}
              />
            )}
          />
          <Input
            containerClassName="sm:col-span-2"
            label="Địa chỉ chi tiết *"
            placeholder="Ví dụ: 123 Nguyễn Văn A"
            error={errors.addressLine?.message}
            disabled={readOnly}
            {...register("addressLine")}
          />
          <Input
            label="Mã tài sản do hệ thống cấp"
            error={errors.code?.message}
            readOnly
            {...register("code")}
          />
          <Controller
            control={control}
            name="propertyType"
            render={({ field }) => (
              <Select
                label="Loại tài sản"
                options={[
                  { value: "HOUSE", label: "Nhà trọ" },
                  { value: "MINI_APARTMENT", label: "Căn hộ mini" },
                  { value: "DORM", label: "Ký túc xá" },
                  { value: "OTHER", label: "Khác" },
                ]}
                value={field.value}
                onValueChangeSync={field.onChange}
                disabled={readOnly}
              />
            )}
          />
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                label="Trạng thái"
                options={[
                  { value: "ACTIVE", label: "Hoạt động" },
                  { value: "INACTIVE", label: "Tạm dừng" },
                  { value: "ARCHIVED", label: "Lưu trữ" },
                ]}
                value={field.value}
                onValueChangeSync={field.onChange}
                disabled={readOnly}
              />
            )}
          />
          <div className="sm:col-span-2">
            <PropertyLocationPicker
              latitude={latitude}
              longitude={longitude}
              disabled={readOnly}
              onChange={(location) => {
                setValue("latitude", location.latitude, { shouldDirty: true });
                setValue("longitude", location.longitude, { shouldDirty: true });
              }}
            />
          </div>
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
