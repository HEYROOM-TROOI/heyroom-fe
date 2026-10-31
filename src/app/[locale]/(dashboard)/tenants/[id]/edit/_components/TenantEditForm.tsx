"use client";

import { useEffect, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useResident, useUpdateResident } from "@/lib/api/resident-domain";
import { toast } from "@/lib/utils/toast";
import { createTenantEditSchema, type TenantEditFormValues } from "@/lib/validations/tenant";
import type { TenantEditFormProps } from "../_types";

export function TenantEditForm({ id }: TenantEditFormProps) {
  const t = useTranslations("tenants");
  const locale = useLocale() as "vi" | "en";
  const tenantEditSchema = useMemo(() => createTenantEditSchema(locale), [locale]);
  const router = useRouter();
  const { data, isLoading, error } = useResident(id);
  const updateMutation = useUpdateResident();

  const {
    register,
    handleSubmit,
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
        full_name: resident.full_name,
        email: resident.email || "",
        phone: resident.phone || "",
        id_number: resident.id_number || "",
        date_of_birth: formattedDate,
        gender: resident.gender || "",
        emergency_contact_name: resident.emergency_contact_name || null,
        emergency_contact_phone: resident.emergency_contact_phone || null,
        emergency_contact_relation: resident.emergency_contact_relation || null,
        version: resident.version,
      });
    }
  }, [data, reset]);

  const onSubmit = async (formData: TenantEditFormValues) => {
    try {
      const payload = {
        full_name: formData.full_name,
        email: formData.email && formData.email.trim() !== "" ? formData.email : undefined,
        phone: formData.phone || null,
        id_number: formData.id_number || null,
        date_of_birth: formData.date_of_birth || undefined,
        gender: formData.gender || null,
        emergency_contact_name: formData.emergency_contact_name || undefined,
        emergency_contact_phone: formData.emergency_contact_phone || undefined,
        emergency_contact_relation: formData.emergency_contact_relation || undefined,
        version: formData.version,
      };

      await updateMutation.mutateAsync({
        id,
        data: payload,
      });

      toast.success(t("edit.success"));
      router.push(`/tenants/${id}`);
    } catch (error: unknown) {
      toast.apiError(error, t("edit.error"));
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
        <p className="text-red-500">{t("edit.notFound")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("edit.title")}
          description={t("edit.description", { id })}
          actions={
            <div className="flex items-center gap-2">
              <Link href={`/tenants/${id}`}>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                  disabled={isSubmitting}
                >
                  {t("edit.cancel")}
                </Button>
              </Link>
              <Button
                type="submit"
                leftIcon={isSubmitting ? undefined : <Save className="h-4 w-4" />}
                disabled={isSubmitting}
                loading={isSubmitting}
              >
                {isSubmitting ? t("edit.saving") : t("edit.save")}
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("edit.basicInfo")}</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label={t("edit.fullName")}
                      {...register("full_name")}
                      error={errors.full_name?.message}
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                  <Input
                    label={t("edit.email")}
                    type="email"
                    {...register("email")}
                    error={errors.email?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label={t("edit.idNumber")}
                    {...register("id_number")}
                    error={errors.id_number?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label={t("edit.phone")}
                    {...register("phone")}
                    error={errors.phone?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label={t("edit.dateOfBirth")}
                    type="date"
                    {...register("date_of_birth")}
                    error={errors.date_of_birth?.message}
                    disabled={isSubmitting}
                  />
                  <p className="self-end text-sm leading-6 text-gray-600">
                    {t("edit.statusNote", { status: data.data.status })}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>{t("edit.emergency")}</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label={t("edit.emergencyName")}
                      {...register("emergency_contact_name")}
                      error={errors.emergency_contact_name?.message}
                      disabled={isSubmitting}
                    />
                  </div>
                  <Input
                    label={t("edit.emergencyPhone")}
                    {...register("emergency_contact_phone")}
                    error={errors.emergency_contact_phone?.message}
                    disabled={isSubmitting}
                  />
                  <Input
                    label={t("edit.emergencyRelation")}
                    placeholder={t("edit.emergencyRelationPlaceholder")}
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
