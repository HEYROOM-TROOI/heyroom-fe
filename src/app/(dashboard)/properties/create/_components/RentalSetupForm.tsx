"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Check, ChevronLeft, Home, Rows3 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useCreateBuilding } from "@/api/endpoints/building";
import { useCreateProperty } from "@/api/endpoints/property";
import { createRoom } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useInvalidate } from "@/lib/query";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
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
      roomCapacity: 2,
      monthlyRent: 0,
      floorCount: 2,
      roomsPerFloor: 4,
      roomCount: 8,
    },
  });
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const chooseModel = (model: RentalSetupType) => {
    setSelectedModel(model);
    setValue("rentalModel", model, { shouldValidate: true });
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
      ? (form.watch("floorCount") ?? 0) * (form.watch("roomsPerFloor") ?? 0)
      : selectedModel === "ROW_HOUSE"
        ? (form.watch("roomCount") ?? 0)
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
            label="Tên nơi cho thuê *"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            className="sm:col-span-2"
            label="Địa chỉ *"
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />
          <Input
            label="Tỉnh / thành phố *"
            error={errors.city?.message}
            {...register("city")}
          />
          <Input label="Quận / huyện" {...register("district")} />
          <Input label="Phường / xã" {...register("ward")} />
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
              <Input
                label="Số tầng *"
                type="number"
                min={2}
                max={30}
                error={errors.floorCount?.message}
                {...register("floorCount", { valueAsNumber: true })}
              />
              <Input
                label="Số phòng mỗi tầng *"
                type="number"
                min={1}
                max={50}
                error={errors.roomsPerFloor?.message}
                {...register("roomsPerFloor", { valueAsNumber: true })}
              />
            </>
          ) : null}
          {selectedModel === "ROW_HOUSE" ? (
            <Input
              label="Tổng số phòng *"
              type="number"
              min={1}
              max={100}
              error={errors.roomCount?.message}
              {...register("roomCount", { valueAsNumber: true })}
            />
          ) : null}
          <Input
            label={
              selectedModel === "WHOLE_HOUSE"
                ? "Diện tích nhà (m²)"
                : "Diện tích mỗi phòng (m²)"
            }
            type="number"
            min={1}
            step="any"
            error={errors.roomAreaM2?.message}
            {...register("roomAreaM2", { valueAsNumber: true })}
          />
          <Input
            label={
              selectedModel === "WHOLE_HOUSE" ? "Sức chứa tối đa *" : "Sức chứa mỗi phòng *"
            }
            type="number"
            min={1}
            error={errors.roomCapacity?.message}
            {...register("roomCapacity", { valueAsNumber: true })}
          />
          <Input
            label={
              selectedModel === "WHOLE_HOUSE"
                ? "Giá thuê nguyên căn / tháng *"
                : "Giá thuê mỗi phòng / tháng *"
            }
            type="number"
            min={0}
            error={errors.monthlyRent?.message}
            {...register("monthlyRent", { valueAsNumber: true })}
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
