"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetBedById, useUpdateBed } from "@/api/endpoints/bed";
import { useGetRooms } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { bedEditSchema, type BedEditFormValues } from "@/lib/validations/bed";
import type { BedEditFormProps } from "../_types";
export function BedEditForm({ bedId, mode = "edit" }: BedEditFormProps) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const { data, isLoading } = useGetBedById(bedId);
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 100,
    sortField: "name",
    sortOrder: "asc",
  });
  const form = useForm<BedEditFormValues>({ resolver: zodResolver(bedEditSchema) });
  const mutation = useUpdateBed({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật giường thành công");
        await invalidate.resource("beds", bedId);
        router.push(`/beds/${bedId}`);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể cập nhật giường"),
    },
  });
  useEffect(() => {
    const item = data?.data;
    if (item)
      form.reset({
        roomId: item.room_id,
        name: item.name,
        code: item.code,
        status: item.status,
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
  const submit = (values: BedEditFormValues) =>
    mutation.mutate({
      id: bedId,
      data: { name: values.name, code: values.code, status: values.status },
    });
  const roomOptions = [
    { value: "", label: "Chọn phòng" },
    ...(roomsData?.data?.rows ?? [])
      .filter((room) => room.capacity > 1)
      .map((item) => ({ value: item.id, label: `${item.name} (${item.code})` })),
  ];
  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin giường</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Select
              label="Phòng ở chung *"
              options={roomOptions}
              value={watch("roomId")}
              onValueChangeSync={(value) => setValue("roomId", value)}
              error={errors.roomId?.message}
              disabled
              required
            />
          </div>
          <Input
            label="Tên giường *"
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <Input
            label="Mã giường *"
            error={errors.code?.message}
            disabled={readOnly}
            {...register("code")}
          />
          <Select
            label="Trạng thái"
            options={[
              { value: "AVAILABLE", label: "Trống" },
              { value: "RESERVED", label: "Đã giữ" },
              { value: "OCCUPIED", label: "Đang thuê" },
              { value: "MAINTENANCE", label: "Bảo trì" },
            ]}
            value={watch("status")}
            onValueChangeSync={(value) =>
              setValue("status", value as BedEditFormValues["status"])
            }
            disabled={readOnly}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        {readOnly ? (
          <Button type="button" onClick={() => router.push(`/beds/${bedId}/edit`)}>
            Chỉnh sửa
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/beds/${bedId}`)}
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
