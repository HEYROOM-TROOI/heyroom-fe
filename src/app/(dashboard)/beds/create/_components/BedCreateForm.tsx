"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBed } from "@/api/endpoints/bed";
import { useGetRooms } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { bedCreateSchema, type BedCreateFormValues } from "@/lib/validations/bed";
export function BedCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 100,
    sortField: "name",
    sortOrder: "asc",
  });
  const form = useForm<BedCreateFormValues>({
    resolver: zodResolver(bedCreateSchema),
    defaultValues: { status: "AVAILABLE" },
  });
  const mutation = useCreateBed({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo giường thành công");
        await invalidate.resource("beds");
        router.push("/beds");
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể tạo giường"),
    },
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const submit = (values: BedCreateFormValues) =>
    mutation.mutate({
      data: {
        room_id: values.roomId,
        name: values.name,
        status: values.status,
      },
    });
  const roomOptions = [
    { value: "", label: "Chọn phòng" },
    ...(roomsData?.data?.rows ?? [])
      .filter(
        (room) => room.capacity > 1 && (room.occupancy?.active_beds ?? 0) < room.capacity,
      )
      .map((item) => ({
        value: item.id,
        label: `${item.name} (${item.code}) — còn ${item.capacity - (item.occupancy?.active_beds ?? 0)} giường`,
      })),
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
              required
            />
          </div>
          <Input label="Tên giường *" error={errors.name?.message} {...register("name")} />
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
            Mã giường và ID kỹ thuật sẽ được hệ thống tự sinh sau khi tạo.
          </p>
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
              setValue("status", value as BedCreateFormValues["status"])
            }
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/beds")}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Tạo giường
        </Button>
      </div>
    </form>
  );
}
