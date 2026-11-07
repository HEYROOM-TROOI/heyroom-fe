"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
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
import { VietmapAddressSearch } from "@/components/maps/VietmapAddressSearch";
import { useAddressKitCommunes, useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { matchAddressOption } from "@/lib/maps/address-options";
import { useInvalidate } from "@/lib/query";
import { canMutateProperty } from "@/lib/auth/property-access";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import {
  createPropertyEditSchema,
  type PropertyEditFormValues,
} from "@/lib/validations/property";
import type { PropertyResponseData } from "@/api/models";

export function PropertyEditForm({
  propertyId,
  mode = "edit",
}: {
  propertyId: string;
  mode?: "view" | "edit";
}) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError } = useGetPropertyById(propertyId);
  const property = data?.data;
  const roles = user ? (user.roles?.length ? user.roles : [user.role]) : [];
  const hasOwnerRole = roles.includes("owner");
  const hasAdminRole = roles.includes("admin");
  const canEdit = canMutateProperty(user, property);

  useEffect(() => {
    if (!user) return;
    if (!hasOwnerRole) {
      router.replace(hasAdminRole ? `/properties/${propertyId}` : "/properties");
    } else if (!isLoading && ((property && !canEdit) || (!property && isError))) {
      router.replace(hasAdminRole ? `/properties/${propertyId}` : "/properties");
    }
  }, [
    canEdit,
    hasAdminRole,
    hasOwnerRole,
    isError,
    isLoading,
    property,
    propertyId,
    router,
    user,
  ]);

  if (isLoading || !user || !property || !canEdit)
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
  const t = useTranslations("properties.properties");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const invalidate = useInvalidate();
  const readOnly = mode === "view";
  const form = useForm<PropertyEditFormValues>({
    resolver: zodResolver(createPropertyEditSchema(locale)),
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
  if (city && !matchAddressOption(provincesQuery.data ?? [], city)) {
    provinceOptions.push({ value: `custom:${city}`, label: city });
  }
  const communeOptions = (communesQuery.data ?? []).map((commune) => ({
    value: commune.code,
    label: commune.name,
  }));
  if (ward && !matchAddressOption(communesQuery.data ?? [], ward)) {
    communeOptions.push({ value: `custom:${ward}`, label: ward });
  }
  const mutation = useUpdateProperty({
    mutation: {
      onSuccess: async () => {
        toast.success(t("form.updateSuccessToast"));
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
          <CardTitle>{t("form.cardTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            containerClassName="sm:col-span-2"
            label={t("form.rentalNameLabel")}
            placeholder={t("form.namePlaceholder")}
            error={errors.name?.message}
            disabled={readOnly}
            {...register("name")}
          />
          <VietmapAddressSearch
            focus={{ latitude, longitude }}
            disabled={readOnly}
            onPlaceSelected={(place) => {
              const province = matchAddressOption(provincesQuery.data ?? [], place.city);
              const wardOption =
                province?.code === provinceCode
                  ? matchAddressOption(communesQuery.data ?? [], place.ward)
                  : undefined;
              setValue("addressLine", place.address_line, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
              setValue("city", province?.name ?? place.city, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
              setValue("district", place.district ?? "", { shouldDirty: true });
              setValue("ward", wardOption?.name ?? place.ward ?? "", {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
              setValue("latitude", place.latitude, { shouldDirty: true });
              setValue("longitude", place.longitude, { shouldDirty: true });
            }}
          />
          <Controller
            control={control}
            name="city"
            render={() => (
              <SearchableSelect
                label={t("form.provinceLabel")}
                required
                options={provinceOptions}
                value={
                  provinceCode ||
                  (city
                    ? (matchAddressOption(provincesQuery.data ?? [], city)?.code ??
                      `custom:${city}`)
                    : "")
                }
                onValueChange={(value) => {
                  if (value.startsWith("custom:")) {
                    setValue("city", value.slice("custom:".length), {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    });
                    setValue("district", "", { shouldDirty: true });
                    setValue("ward", "", { shouldDirty: true });
                    return;
                  }
                  const province = provincesQuery.data?.find((item) => item.code === value);
                  setValue("city", province?.name ?? "", {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                  setValue("district", "", { shouldDirty: true });
                  setValue("ward", "", { shouldDirty: true });
                }}
                placeholder={t("form.provincePlaceholder")}
                searchPlaceholder={t("form.provinceSearch")}
                emptyText={t("form.noResults")}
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
                label={t("form.wardLabel")}
                options={communeOptions}
                value={
                  communeCode ||
                  (ward
                    ? (matchAddressOption(communesQuery.data ?? [], ward)?.code ??
                      `custom:${ward}`)
                    : "")
                }
                onValueChange={(value) => {
                  if (value.startsWith("custom:")) {
                    setValue("ward", value.slice("custom:".length), {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    });
                    return;
                  }
                  const commune = communesQuery.data?.find((item) => item.code === value);
                  setValue("ward", commune?.name ?? "", {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                }}
                placeholder={
                  provinceCode ? t("form.wardPlaceholder") : t("form.wardBeforeProvince")
                }
                searchPlaceholder={t("form.wardSearch")}
                emptyText={t("form.noResults")}
                isLoading={communesQuery.isLoading}
                error={errors.ward?.message}
                disabled={readOnly || !provinceCode}
                clearable={false}
              />
            )}
          />
          <Input
            containerClassName="sm:col-span-2"
            label={t("form.detailAddressLabel")}
            placeholder={t("form.addressPlaceholder")}
            error={errors.addressLine?.message}
            disabled={readOnly}
            {...register("addressLine")}
          />
          <Input
            label={t("form.codeLabel")}
            error={errors.code?.message}
            readOnly
            {...register("code")}
          />
          <Controller
            control={control}
            name="propertyType"
            render={({ field }) => (
              <Select
                label={t("common.typeLabel")}
                options={[
                  { value: "HOUSE", label: t("labels.typeOption.HOUSE") },
                  { value: "MINI_APARTMENT", label: t("labels.typeOption.MINI_APARTMENT") },
                  { value: "DORM", label: t("labels.typeOption.DORM") },
                  { value: "OTHER", label: t("labels.typeOption.OTHER") },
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
                label={t("common.statusLabel")}
                options={[
                  { value: "ACTIVE", label: t("labels.status.ACTIVE") },
                  { value: "INACTIVE", label: t("labels.status.INACTIVE") },
                  { value: "ARCHIVED", label: t("labels.status.ARCHIVED") },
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
            {t("edit.currentLabel")}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/properties/${propertyId}`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              {t("form.update")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
