"use client";

import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { createResident, type ResidentCreateInput } from "@/lib/api/resident-domain";
import { useGetProperties } from "@/api/endpoints/property";

const VI = {
  propertyIdInvalid: "Nhập property ID hợp lệ",
  fullNameRequired: "Họ tên là bắt buộc",
  emailInvalid: "Email không hợp lệ",
} as const;

const EN: Record<keyof typeof VI, string> = {
  propertyIdInvalid: "Enter a valid property ID",
  fullNameRequired: "Full name is required",
  emailInvalid: "Invalid email address",
};

function createSchema(locale: "vi" | "en") {
  const m = locale === "en" ? EN : VI;
  return z.object({
    property_id: z.string().uuid(m.propertyIdInvalid),
    full_name: z.string().trim().min(1, m.fullNameRequired).max(200),
    email: z.union([z.string().email(m.emailInvalid), z.literal("")]),
    phone: z.string().max(25).optional(),
    id_number: z.string().max(50).optional(),
    date_of_birth: z.string().optional(),
    gender: z.string().max(20).optional(),
    emergency_contact_name: z.string().max(200).optional(),
    emergency_contact_phone: z.string().max(25).optional(),
    emergency_contact_relation: z.string().max(100).optional(),
  });
}

type FormValues = z.infer<ReturnType<typeof createSchema>>;

export function TenantCreateForm() {
  const t = useTranslations("tenants");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const queryClient = useQueryClient();
  const schema = createSchema(locale);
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
      // Write bypasses useMutation, so the MutationCache hook can't see it.
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(t("create.success"));
      router.push(resident ? `/tenants/${resident.id}` : "/tenants");
    } catch (error) {
      toast.apiError(error, t("create.error"));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <PageHeader
        title={t("create.title")}
        description={t("create.description")}
        actions={
          <div className="flex gap-2">
            <Link href="/tenants">
              <Button
                type="button"
                variant="outline"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                {t("create.back")}
              </Button>
            </Link>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {t("create.save")}
            </Button>
          </div>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t("create.personalInfo")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label={t("create.fullName")}
                  placeholder={t("create.fullNamePlaceholder")}
                  error={errors.full_name?.message}
                  {...register("full_name")}
                />
              </div>
              <Input
                label={t("create.email")}
                type="email"
                placeholder="email@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input
                label={t("create.phone")}
                placeholder={t("create.phonePlaceholder")}
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label={t("create.idNumber")}
                placeholder={t("create.idNumberPlaceholder")}
                error={errors.id_number?.message}
                {...register("id_number")}
              />
              <Input
                label={t("create.dateOfBirth")}
                type="date"
                error={errors.date_of_birth?.message}
                {...register("date_of_birth")}
              />
              <Input
                label={t("create.gender")}
                placeholder={t("create.genderPlaceholder")}
                error={errors.gender?.message}
                {...register("gender")}
              />
              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="property_id"
                  render={({ field }) => (
                    <Select
                      label={t("create.property")}
                      placeholder={
                        properties.isLoading
                          ? t("create.propertyLoading")
                          : t("create.propertyPlaceholder")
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
            <CardTitle>{t("create.handoffTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-gray-600">{t("create.handoffDescription")}</p>
          </CardContent>
        </Card>
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>{t("create.emergency")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label={t("create.emergencyName")}
                {...register("emergency_contact_name")}
              />
              <Input
                label={t("create.emergencyPhone")}
                {...register("emergency_contact_phone")}
              />
              <Input
                label={t("create.emergencyRelation")}
                {...register("emergency_contact_relation")}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
