"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MultiBedSelector } from "@/components/filters/multi-bed-selector";
import { useCreateResident } from "@/api/endpoints/residents";
import { tenantCreateSchema, type TenantCreateFormValues } from "@/lib/validations/tenant";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import {
  useGetApartmentsInfinite,
  useGetBedsInfinite,
  useGetRoomsInfinite,
} from "@/lib/hooks/use-location-infinite-queries";

export function TenantCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TenantCreateFormValues>({
    resolver: zodResolver(tenantCreateSchema),
    defaultValues: {
      bedIds: [],
      buildingId: "",
      apartmentId: "",
      roomId: "",
    },
  });

  const watchedBedIds = watch("bedIds");
  const bedIds = useMemo(() => watchedBedIds ?? [], [watchedBedIds]);

  const bedsQuery = useGetBedsInfinite(
    {
      pageSize: 100,
      sortOrder: "asc",
      sortField: "name",
      filters: "deleted_at==null",
    },
    { enabled: bedIds.length > 0 },
  );
  const roomsQuery = useGetRoomsInfinite(
    {
      pageSize: 100,
      sortOrder: "asc",
      sortField: "name",
      filters: "deleted_at==null",
    },
    { enabled: bedIds.length > 0 },
  );
  const apartmentsQuery = useGetApartmentsInfinite(
    {
      pageSize: 100,
      sortOrder: "asc",
      sortField: "name",
      filters: "deleted_at==null",
    },
    { enabled: bedIds.length > 0 },
  );

  const allBeds = useMemo(
    () => bedsQuery.data?.pages.flatMap((page) => page.data?.rows ?? []) ?? [],
    [bedsQuery.data],
  );
  const allRooms = useMemo(
    () => roomsQuery.data?.pages.flatMap((page) => page.data?.rows ?? []) ?? [],
    [roomsQuery.data],
  );
  const allApartments = useMemo(
    () => apartmentsQuery.data?.pages.flatMap((page) => page.data?.rows ?? []) ?? [],
    [apartmentsQuery.data],
  );

  const selectedLocation = useMemo(() => {
    if (bedIds.length === 0) {
      return {
        buildingId: "",
        apartmentId: "",
        roomId: "",
      };
    }

    const firstBed = allBeds.find((bed) => bedIds.includes(bed.id));
    if (!firstBed) {
      return {
        buildingId: "",
        apartmentId: "",
        roomId: "",
      };
    }

    const room = allRooms.find((item) => item.id === firstBed.room_id);
    const apartment = room
      ? allApartments.find((item) => item.id === room.apartment_id)
      : undefined;

    return {
      buildingId: apartment?.building_id ?? "",
      apartmentId: room?.apartment_id ?? "",
      roomId: firstBed.room_id ?? "",
    };
  }, [allApartments, allBeds, allRooms, bedIds]);

  useEffect(() => {
    setValue("buildingId", selectedLocation.buildingId, { shouldValidate: true });
    setValue("apartmentId", selectedLocation.apartmentId, { shouldValidate: true });
    setValue("roomId", selectedLocation.roomId, { shouldValidate: true });
  }, [selectedLocation, setValue]);

  const createResidentMutation = useCreateResident({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo cư dân thành công");
        // Beds are linked at create time, so reflect the bed change too.
        await invalidate.resource(["residents", "beds"]);
        router.push("/tenants");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo cư dân");
      },
    },
  });

  const onSubmit = (values: TenantCreateFormValues) => {
    createResidentMutation.mutate({
      data: {
        full_name: values.fullName,
        email: values.email || undefined,
        phone: values.phone,
        id_card: values.nationalId,
        date_of_birth: values.dateOfBirth || undefined,
        nationality: values.nationality || undefined,
        job: values.job || undefined,
        move_in_at: values.moveInAt || undefined,
        emergency_contact_name: values.emergencyContactName || undefined,
        emergency_contact_phone: values.emergencyContactPhone || undefined,
        emergency_contact_relationship: values.emergencyContactRelationship || undefined,
        bed_ids: values.bedIds,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <PageHeader
        title="Thêm cư dân mới"
        description="Điền đầy đủ thông tin để tạo hồ sơ cư dân"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/tenants">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Quay lại
              </Button>
            </Link>
            <Button
              type="submit"
              loading={isSubmitting || createResidentMutation.isPending}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Lưu hồ sơ
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cá nhân</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    label={
                      <>
                        Họ và tên <span className="text-destructive">*</span>
                      </>
                    }
                    placeholder="Nguyễn Văn An"
                    error={errors.fullName?.message}
                    required
                    {...register("fullName")}
                  />
                </div>
                <Input
                  label="Email"
                  type="email"
                  placeholder="email@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  label={
                    <>
                      Số điện thoại <span className="text-destructive">*</span>
                    </>
                  }
                  placeholder="0901234567"
                  error={errors.phone?.message}
                  required
                  {...register("phone")}
                />
                <Input
                  label={
                    <>
                      CCCD / CMND <span className="text-destructive">*</span>
                    </>
                  }
                  placeholder="001234567890"
                  error={errors.nationalId?.message}
                  required
                  {...register("nationalId")}
                />
                <Input
                  label="Ngày sinh"
                  type="date"
                  error={errors.dateOfBirth?.message}
                  {...register("dateOfBirth")}
                />
                <Input
                  label="Quốc tịch"
                  placeholder="Việt Nam"
                  error={errors.nationality?.message}
                  {...register("nationality")}
                />
                <Input
                  label="Nghề nghiệp"
                  placeholder="Kỹ sư phần mềm"
                  error={errors.job?.message}
                  {...register("job")}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Liên hệ khẩn cấp</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Họ tên người liên hệ"
                  placeholder="Nguyễn Thị Mẹ"
                  error={errors.emergencyContactName?.message}
                  {...register("emergencyContactName")}
                />
                <Input
                  label="Số điện thoại"
                  placeholder="0901234567"
                  error={errors.emergencyContactPhone?.message}
                  {...register("emergencyContactPhone")}
                />
                <Input
                  label="Quan hệ"
                  placeholder="Mẹ, Ba, Vợ, Bạn bè..."
                  error={errors.emergencyContactRelationship?.message}
                  {...register("emergencyContactRelationship")}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cư trú</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-foreground mb-1.5 text-sm font-medium">
                    Vị trí và giường <span className="text-destructive">*</span>
                  </p>
                  <MultiBedSelector
                    value={bedIds}
                    onChange={(ids) => setValue("bedIds", ids, { shouldValidate: true })}
                    className="flex flex-col gap-3"
                  />
                  {(errors.buildingId ||
                    errors.apartmentId ||
                    errors.roomId ||
                    errors.bedIds) && (
                    <p className="text-destructive mt-1 text-xs">
                      {errors.bedIds?.message ??
                        errors.roomId?.message ??
                        errors.apartmentId?.message ??
                        errors.buildingId?.message}
                    </p>
                  )}
                </div>

                <Input
                  label="Ngày dọn vào"
                  type="date"
                  error={errors.moveInAt?.message}
                  {...register("moveInAt")}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <input type="hidden" {...register("buildingId")} />
      <input type="hidden" {...register("apartmentId")} />
      <input type="hidden" {...register("roomId")} />
    </form>
  );
}
