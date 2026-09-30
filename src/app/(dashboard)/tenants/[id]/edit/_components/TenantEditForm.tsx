"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useResident, useUpdateResident } from "@/lib/api/resident-domain";
import { toast } from "@/lib/utils/toast";
import { tenantEditSchema, type TenantEditFormValues } from "@/lib/validations/tenant";
import type { TenantEditFormProps } from "../_types";

export function TenantEditForm({ id }: TenantEditFormProps) {
  const router = useRouter();
  const { data, isLoading, error } = useResident(id);
  const updateMutation = useUpdateResident();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TenantEditFormValues>({
    resolver: zodResolver(tenantEditSchema),
  });

  useEffect(() => {
    if (data?.data) {
      const resident = data.data;
      let formattedDate = resident.date_of_birth || null;
      if (formattedDate) {
        formattedDate = formattedDate.split("T")[0];
      }

      reset({
        user_id: resident.user_id || null,
        full_name: resident.full_name,
        email: resident.email || "",
        phone: resident.phone || "",
        id_number: resident.id_number || "",
        date_of_birth: formattedDate,
        gender: resident.gender || "",
        emergency_contact_name: resident.emergency_contact_name || null,
        emergency_contact_phone: resident.emergency_contact_phone || null,
        emergency_contact_relation: resident.emergency_contact_relation || null,
        status: resident.status,
        version: resident.version,
      });
    }
  }, [data, reset]);

  const onSubmit = async (formData: TenantEditFormValues) => {
    try {
      const payload = {
        user_id: formData.user_id || undefined,
        full_name: formData.full_name,
        email: formData.email && formData.email.trim() !== "" ? formData.email : undefined,
        phone: formData.phone || null,
        id_number: formData.id_number || null,
        date_of_birth: formData.date_of_birth || undefined,
        gender: formData.gender || null,
        emergency_contact_name: formData.emergency_contact_name || undefined,
        emergency_contact_phone: formData.emergency_contact_phone || undefined,
        emergency_contact_relation: formData.emergency_contact_relation || undefined,
        status: formData.status,
        version: formData.version,
      };

      await updateMutation.mutateAsync({
        id,
        data: payload,
      });

      toast.success("Cập nhật hồ sơ cư dân thành công");
      router.push(`/tenants/${id}`);
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi cập nhật hồ sơ");
    }
  };

  if (isLoading) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-red-500">Không tìm thấy cư dân</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Chỉnh sửa hồ sơ cư dân"
          description={`ID: ${id}`}
          actions={
            <div className="flex items-center gap-2">
              <Link href={`/tenants/${id}`}>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                  disabled={isSubmitting}
                >
                  Hủy
                </Button>
              </Link>
              <Button
                type="submit"
                leftIcon={isSubmitting ? undefined : <Save className="h-4 w-4" />}
                disabled={isSubmitting}
                loading={isSubmitting}
              >
                {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cơ bản</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Họ và tên *"
                      {...register("full_name")}
                      error={errors.full_name?.message}
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    {...register("email")}
                    error={errors.email?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="Số giấy tờ tùy thân"
                    {...register("id_number")}
                    error={errors.id_number?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="Số điện thoại"
                    {...register("phone")}
                    error={errors.phone?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="Ngày sinh"
                    type="date"
                    {...register("date_of_birth")}
                    error={errors.date_of_birth?.message}
                    disabled={isSubmitting}
                  />
                  <Select
                    label="Trạng thái *"
                    value={watch("status")}
                    onValueChangeSync={(v) =>
                      setValue("status", v as TenantEditFormValues["status"])
                    }
                    error={errors.status?.message}
                    disabled={isSubmitting}
                    options={[
                      { value: "ACTIVE", label: "Đang ở" },
                      { value: "INACTIVE", label: "Không hoạt động" },
                      { value: "PENDING_INVITE", label: "Chờ mời" },
                      { value: "MOVED_OUT", label: "Đã chuyển đi" },
                      { value: "ARCHIVED", label: "Lưu trữ" },
                    ]}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Liên hệ khẩn cấp</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Họ tên người liên hệ"
                      {...register("emergency_contact_name")}
                      error={errors.emergency_contact_name?.message}
                      disabled={isSubmitting}
                    />
                  </div>
                  <Input
                    label="Số điện thoại"
                    {...register("emergency_contact_phone")}
                    error={errors.emergency_contact_phone?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="Quan hệ"
                    placeholder="Ví dụ: Mẹ, Vợ, Anh trai..."
                    {...register("emergency_contact_relation")}
                    error={errors.emergency_contact_relation?.message}
                    disabled={isSubmitting}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div></div>
        </div>
      </div>
    </form>
  );
}
