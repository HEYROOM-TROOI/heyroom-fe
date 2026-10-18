"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Check, ChevronLeft, Home, Rows3 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useCreateBuilding } from "@/api/endpoints/building";
import { useCreateProperty } from "@/api/endpoints/property";
import { createRoom } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useInvalidate } from "@/lib/query";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { provinceOptions } from "@/lib/vietnam-locations";
import {
  rentalSetupSchema,
  type RentalSetupFormValues,
  type RentalSetupType,
} from "@/lib/validations/rental-setup";

const modelOptions: Array<{
  value: RentalSetupType;
  title: string;
  description: string;
  example: string;
  icon: typeof Building2;
}> = [
  {
    value: "MULTI_FLOOR",
    title: "Tòa nhà nhiều tầng",
    description: "Ký túc xá, trọ hiện đại hoặc nhà lớn được chia thành nhiều phòng.",
    example: "Quản lý phòng theo từng tầng",
    icon: Building2,
  },
  {
    value: "ROW_HOUSE",
    title: "Dãy trọ một tầng",
    description: "Một dãy nằm chủ yếu ở tầng trệt, gồm nhiều phòng liền nhau.",
    example: "Quản lý danh sách phòng trong dãy",
    icon: Rows3,
  },
  {
    value: "WHOLE_HOUSE",
    title: "Nhà cho thuê nguyên căn",
    description: "Toàn bộ căn nhà được cho một hộ hoặc một nhóm người thuê.",
    example: "Quản lý như một đơn vị cho thuê",
    icon: Home,
  },
];

const propertyTypeByModel = {
  MULTI_FLOOR: "MINI_APARTMENT",
  ROW_HOUSE: "DORM",
  WHOLE_HOUSE: "HOUSE",
} as const;

function makeRoomDrafts(values: RentalSetupFormValues) {
  if (values.rentalModel === "WHOLE_HOUSE") {
    return [{ name: "Nhà nguyên căn", floor: null }];
  }

  if (values.rentalModel === "ROW_HOUSE") {
    return Array.from({ length: values.roomCount ?? 0 }, (_, index) => ({
      name: `Phòng ${String(index + 1).padStart(2, "0")}`,
      floor: 1,
    }));
  }

  return Array.from({ length: values.floorCount ?? 0 }, (_, floorIndex) =>
    Array.from({ length: values.roomsPerFloor ?? 0 }, (_, roomIndex) => ({
      name: `Phòng ${floorIndex + 1}${String(roomIndex + 1).padStart(2, "0")}`,
      floor: floorIndex + 1,
    })),
  ).flat();
}

export function RentalSetupForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const [selectedModel, setSelectedModel] = useState<RentalSetupType | null>(null);
  const propertyMutation = useCreateProperty();
  const buildingMutation = useCreateBuilding();
  const form = useForm<RentalSetupFormValues>({
    resolver: zodResolver(rentalSetupSchema),
    defaultValues: {
      rentalModel: "MULTI_FLOOR",
      city: "",
      district: "",
      roomAreaM2: 20,
      roomCapacity: 2,
      monthlyRent: 1_000_000,
      floorCount: 2,
      roomsPerFloor: 4,
      roomCount: 8,
    },
  });
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = form;
  const floorCount = useWatch({ control, name: "floorCount" });
  const roomsPerFloor = useWatch({ control, name: "roomsPerFloor" });
  const roomCount = useWatch({ control, name: "roomCount" });

  const chooseModel = (model: RentalSetupType) => {
    setSelectedModel(model);
    setValue("rentalModel", model, { shouldValidate: true });
    setValue("roomAreaM2", model === "WHOLE_HOUSE" ? 80 : 20);
    setValue("roomCapacity", model === "WHOLE_HOUSE" ? 4 : 2);
    setValue("monthlyRent", model === "WHOLE_HOUSE" ? 5_000_000 : 1_000_000);
  };

  const submit = async (values: RentalSetupFormValues) => {
    let propertyId: string | undefined;
    try {
      const propertyResponse = await propertyMutation.mutateAsync({
        data: {
          name: values.name,
          property_type: propertyTypeByModel[values.rentalModel],
          address_line: values.addressLine,
          city: values.city,
          district: values.district || null,
          ward: values.ward || null,
          status: "ACTIVE",
        },
      });
      propertyId = propertyResponse.data?.id;
      if (!propertyId) throw new Error("Không nhận được ID tài sản vừa tạo");

      let buildingId: string | undefined;
      if (values.rentalModel !== "WHOLE_HOUSE") {
        const buildingResponse = await buildingMutation.mutateAsync({
          data: {
            property_id: propertyId,
            name: values.rentalModel === "MULTI_FLOOR" ? "Tòa chính" : "Dãy trọ",
            floor_count: values.rentalModel === "MULTI_FLOOR" ? values.floorCount : 1,
            status: "ACTIVE",
          },
        });
        buildingId = buildingResponse.data?.id;
        if (!buildingId) throw new Error("Không nhận được ID khu nhà vừa tạo");
      }

      const rooms = makeRoomDrafts(values);
      for (let index = 0; index < rooms.length; index += 10) {
        const batch = rooms.slice(index, index + 10);
        await Promise.all(
          batch.map((room) =>
            createRoom({
              property_id: propertyId!,
              building_id: buildingId,
              name: room.name,
              floor: room.floor,
              area_m2: values.roomAreaM2 ?? null,
              capacity: values.roomCapacity,
              monthly_rent: values.monthlyRent,
              status: "VACANT",
              public_visibility: "PRIVATE",
            }),
          ),
        );
      }

      await Promise.all([
        invalidate.resource("property"),
        invalidate.resource("buildings"),
        invalidate.resource("rooms"),
      ]);
      toast.success(`Đã tạo ${values.name} và ${rooms.length} phòng`);
      router.push(`/properties/${propertyId}`);
    } catch (error) {
      if (propertyId) {
        toast.warning(
          "Tài sản đã được tạo nhưng cấu trúc phòng chưa hoàn tất. Bạn có thể tiếp tục trong trang tổng quan.",
        );
        router.push(`/properties/${propertyId}`);
        return;
      }
      toast.apiError(error, "Không thể tạo nơi cho thuê");
    }
  };

  if (!selectedModel) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Bạn đang muốn quản lý loại nào?
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Chọn theo cách bạn cho thuê. Hệ thống sẽ tự chuẩn bị cấu trúc phù hợp.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {modelOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => chooseModel(option.value)}
                className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-[#b85e15] hover:bg-[#fffaf4] focus-visible:ring-2 focus-visible:ring-[#b85e15] focus-visible:outline-none"
              >
                <span className="inline-flex rounded-xl bg-[#f7efe4] p-3 text-[#b85e15]">
                  <Icon className="size-6" />
                </span>
                <span className="mt-5 block text-lg font-semibold text-slate-950">
                  {option.title}
                </span>
                <span className="mt-2 block text-sm leading-6 text-slate-600">
                  {option.description}
                </span>
                <span className="mt-4 flex items-center gap-2 text-sm font-medium text-[#9a4b11]">
                  <Check className="size-4" /> {option.example}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const selectedOption = modelOptions.find((option) => option.value === selectedModel)!;
  const estimatedRooms =
    selectedModel === "MULTI_FLOOR"
      ? (floorCount ?? 0) * (roomsPerFloor ?? 0)
      : selectedModel === "ROW_HOUSE"
        ? (roomCount ?? 0)
        : 1;

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => setSelectedModel(null)}
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
      >
        <ChevronLeft className="size-4" /> Chọn lại loại hình
      </button>

      <Card className="border-[#e7c7a8] bg-[#fffaf4]">
        <CardContent className="flex items-start gap-4 pt-5">
          <selectedOption.icon className="mt-0.5 size-6 shrink-0 text-[#b85e15]" />
          <div>
            <p className="font-semibold text-slate-950">{selectedOption.title}</p>
            <p className="mt-1 text-sm text-slate-600">{selectedOption.description}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin nơi cho thuê</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input
            className="sm:col-span-2"
            label="Tên nơi cho thuê *"
            error={errors.name?.message}
            {...register("name")}
          />
          <Controller
            control={control}
            name="city"
            render={({ field }) => (
              <SearchableSelect
                label="Tỉnh / thành phố"
                required
                options={provinceOptions}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue("district", "");
                }}
                placeholder="Chọn tỉnh / thành phố"
                searchPlaceholder="Tìm tỉnh / thành phố..."
                error={errors.city?.message}
                allowCustomValue
                clearable={false}
              />
            )}
          />
          <Controller
            control={control}
            name="district"
            render={({ field }) => (
              <SearchableSelect
                label="Quận / huyện"
                options={[]}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Chọn hoặc nhập quận / huyện"
                searchPlaceholder="Nhập tên quận / huyện..."
                emptyText="Nhập tên quận / huyện để thêm"
                error={errors.district?.message}
                allowCustomValue
              />
            )}
          />
          <Input
            className="sm:col-span-2"
            label="Địa chỉ chi tiết *"
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedModel === "MULTI_FLOOR"
              ? "Thiết lập tầng và phòng"
              : selectedModel === "ROW_HOUSE"
                ? "Thiết lập phòng trong dãy"
                : "Thông tin cho thuê nguyên căn"}
          </CardTitle>
          <p className="text-sm text-slate-500">
            Các phòng được tạo ở trạng thái trống và riêng tư. Bạn có thể chỉnh từng phòng sau.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {selectedModel === "MULTI_FLOOR" ? (
            <>
              <Controller
                control={control}
                name="floorCount"
                render={({ field }) => (
                  <FormattedNumberInput
                    label="Số tầng *"
                    value={field.value}
                    onValueChange={field.onChange}
                    error={errors.floorCount?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="roomsPerFloor"
                render={({ field }) => (
                  <FormattedNumberInput
                    label="Số phòng mỗi tầng *"
                    value={field.value}
                    onValueChange={field.onChange}
                    error={errors.roomsPerFloor?.message}
                  />
                )}
              />
            </>
          ) : null}
          {selectedModel === "ROW_HOUSE" ? (
            <Controller
              control={control}
              name="roomCount"
              render={({ field }) => (
                <FormattedNumberInput
                  label="Tổng số phòng *"
                  value={field.value}
                  onValueChange={field.onChange}
                  error={errors.roomCount?.message}
                />
              )}
            />
          ) : null}
          <Controller
            control={control}
            name="roomAreaM2"
            render={({ field }) => (
              <FormattedNumberInput
                label={
                  selectedModel === "WHOLE_HOUSE" ? "Diện tích nhà" : "Diện tích mỗi phòng"
                }
                value={field.value}
                onValueChange={field.onChange}
                maximumFractionDigits={2}
                suffix="m²"
                error={errors.roomAreaM2?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="roomCapacity"
            render={({ field }) => (
              <FormattedNumberInput
                label={
                  selectedModel === "WHOLE_HOUSE"
                    ? "Sức chứa tối đa *"
                    : "Sức chứa mỗi phòng *"
                }
                value={field.value}
                onValueChange={field.onChange}
                suffix="người"
                error={errors.roomCapacity?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="monthlyRent"
            render={({ field }) => (
              <FormattedNumberInput
                label={
                  selectedModel === "WHOLE_HOUSE"
                    ? "Giá thuê nguyên căn / tháng *"
                    : "Giá thuê mỗi phòng / tháng *"
                }
                value={field.value}
                onValueChange={field.onChange}
                suffix="₫"
                error={errors.monthlyRent?.message}
              />
            )}
          />
          <div
            className={cn(
              "rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm",
              selectedModel === "WHOLE_HOUSE" && "sm:col-span-2",
            )}
          >
            Hệ thống sẽ tạo <strong>{estimatedRooms} đơn vị cho thuê</strong>. Tên phòng và mã
            kỹ thuật được sinh tự động.
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/properties")}>
          Hủy
        </Button>
        <Button
          type="submit"
          loading={isSubmitting || propertyMutation.isPending || buildingMutation.isPending}
        >
          Tạo và xem tổng quan
        </Button>
      </div>
    </form>
  );
}
