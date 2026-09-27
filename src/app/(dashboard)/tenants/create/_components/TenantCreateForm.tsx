"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import {
  createResident,
  createResidentStay,
  type ResidentCreateInput,
  type ResidentStayCreateInput,
} from "@/lib/api/resident-domain";
import { useGetProperties } from "@/api/endpoints/property";

const schema = z.object({
  property_id: z.string().uuid("Nhập property ID hợp lệ"),
  full_name: z.string().trim().min(1, "Họ tên là bắt buộc").max(200),
  email: z.union([z.string().email("Email không hợp lệ"), z.literal("")]),
  phone: z.string().max(25).optional(),
  id_number: z.string().max(50).optional(),
  date_of_birth: z.string().optional(),
  gender: z.string().max(20).optional(),
  emergency_contact_name: z.string().max(200).optional(),
  emergency_contact_phone: z.string().max(25).optional(),
  emergency_contact_relation: z.string().max(100).optional(),
  room_id: z.string().optional(),
  bed_id: z.string().optional(),
  move_in_at: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function TenantCreateForm() {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      property_id: "",
      email: "",
      phone: "",
      id_number: "",
      gender: "",
      room_id: "",
      bed_id: "",
      move_in_at: "",
    },
  });
  const properties = useGetProperties({ page: 1, pageSize: 100, status: "ACTIVE" });
  const propertyOptions = (properties.data?.data?.rows ?? []).map((property) => ({
    value: property.id,
    label: `${property.name} · ${property.address_line}`,
  }));

  async function onSubmit(values: FormValues) {
    const payload: ResidentCreateInput = {
      property_id: values.property_id,
      full_name: values.full_name,
      email: values.email || null,
      phone: values.phone || null,
      id_number: values.id_number || null,
      date_of_birth: values.date_of_birth || null,
      gender: values.gender || null,
      emergency_contact_name: values.emergency_contact_name || null,
      emergency_contact_phone: values.emergency_contact_phone || null,
      emergency_contact_relation: values.emergency_contact_relation || null,
    };
    try {
      const residentResponse = await createResident(payload);
      const resident = residentResponse.data;
      if (resident && values.room_id) {
        const stay: ResidentStayCreateInput = {
          property_id: values.property_id,
          room_id: values.room_id,
          bed_id: values.bed_id || null,
          ...(values.move_in_at
            ? { move_in_at: new Date(values.move_in_at).toISOString() }
            : {}),
        };
        await createResidentStay(resident.id, stay);
      }
      toast.success(
        values.room_id ? "Đã tạo hồ sơ và ghi nhận lưu trú" : "Đã tạo hồ sơ cư dân",
      );
      router.push(resident ? `/tenants/${resident.id}` : "/tenants");
    } catch (error) {
      toast.apiError(error, "Không thể tạo hồ sơ cư dân");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <PageHeader
        title="Thêm cư dân"
        description="Tạo hồ sơ và tùy chọn ghi nhận phòng ở ngay trong một giao dịch"
        actions={
          <div className="flex gap-2">
            <Link href="/tenants">
              <Button
                type="button"
                variant="outline"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Quay lại
              </Button>
            </Link>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Lưu hồ sơ
            </Button>
          </div>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Họ và tên *"
                  placeholder="Nguyễn Văn An"
                  error={errors.full_name?.message}
                  {...register("full_name")}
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
                label="Số điện thoại"
                placeholder="0901234567"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label="CCCD / Hộ chiếu"
                placeholder="001234567890"
                error={errors.id_number?.message}
                {...register("id_number")}
              />
              <Input
                label="Ngày sinh"
                type="date"
                error={errors.date_of_birth?.message}
                {...register("date_of_birth")}
              />
              <Input
                label="Giới tính"
                placeholder="female / male / other"
                error={errors.gender?.message}
                {...register("gender")}
              />
              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="property_id"
                  render={({ field }) => (
                    <Select
                      label="Bất động sản *"
                      placeholder={
                        properties.isLoading ? "Đang tải bất động sản..." : "Chọn bất động sản"
                      }
                      options={propertyOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      error={errors.property_id?.message}
                      disabled={properties.isLoading || properties.isError}
                    />
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lưu trú ban đầu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <Input
                label="Room ID"
                placeholder="UUID phòng (tùy chọn)"
                error={errors.room_id?.message}
                {...register("room_id")}
              />
              <Input
                label="Bed ID"
                placeholder="UUID giường (tùy chọn)"
                error={errors.bed_id?.message}
                {...register("bed_id")}
              />
              <Input
                label="Ngày nhận phòng"
                type="datetime-local"
                error={errors.move_in_at?.message}
                {...register("move_in_at")}
              />
              <p className="text-xs leading-5 text-gray-500">
                Bỏ trống Room ID nếu chỉ tạo hồ sơ. Khi có Room ID, hệ thống kiểm tra scope
                property và chống trùng khoảng thời gian ở.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Liên hệ khẩn cấp</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Input label="Họ tên" {...register("emergency_contact_name")} />
              <Input label="Số điện thoại" {...register("emergency_contact_phone")} />
              <Input label="Mối quan hệ" {...register("emergency_contact_relation")} />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
