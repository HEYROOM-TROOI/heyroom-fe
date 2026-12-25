"use client";

import { useMemo, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Check, ChevronLeft, Home, Rows3 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useCreateBuilding } from "@/api/endpoints/building";
import { useCreateProperty } from "@/api/endpoints/property";
import { createRoom } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { PropertyLocationPicker } from "@/components/properties/PropertyLocationPicker";
import { MapAddressSearch } from "@/components/maps/MapAddressSearch";
import type { MapAddressPlace } from "@/lib/api/map-address";
import { useAddressKitCommunes, useAddressKitProvinces } from "@/lib/hooks/use-address-kit";
import { matchAddressOption } from "@/lib/maps/address-options";
import { useInvalidate } from "@/lib/query";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/i18n/navigation";
import { SUBSCRIPTION_QUERY_KEY, getMySubscription } from "@/lib/api/owner-applications";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import {
  createRentalSetupSchema,
  type RentalSetupFormValues,
  type RentalSetupType,
} from "@/lib/validations/rental-setup";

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
    Array.from({ length: values.roomCountsByFloor?.[floorIndex] ?? 0 }, (_, roomIndex) => ({
      name: `Phòng ${floorIndex + 1}${String(roomIndex + 1).padStart(2, "0")}`,
      floor: floorIndex + 1,
    })),
  ).flat();
}

export function RentalSetupForm() {
  const t = useTranslations("properties.properties");
  const locale = useLocale();
  const router = useRouter();
  const invalidate = useInvalidate();
  const [selectedModel, setSelectedModel] = useState<RentalSetupType | null>(null);
  const [provinceCode, setProvinceCode] = useState("");
  const [communeCode, setCommuneCode] = useState("");
  const provincesQuery = useAddressKitProvinces();
  const communesQuery = useAddressKitCommunes(provinceCode);
  const propertyMutation = useCreateProperty();
  const buildingMutation = useCreateBuilding();
  const modelOptions: Array<{
    value: RentalSetupType;
    title: string;
    description: string;
    example: string;
    icon: typeof Building2;
  }> = [
    {
      value: "MULTI_FLOOR",
      title: t("create.model.MULTI_FLOOR.title"),
      description: t("create.model.MULTI_FLOOR.description"),
      example: t("create.model.MULTI_FLOOR.example"),
      icon: Building2,
    },
    {
      value: "ROW_HOUSE",
      title: t("create.model.ROW_HOUSE.title"),
      description: t("create.model.ROW_HOUSE.description"),
      example: t("create.model.ROW_HOUSE.example"),
      icon: Rows3,
    },
    {
      value: "WHOLE_HOUSE",
      title: t("create.model.WHOLE_HOUSE.title"),
      description: t("create.model.WHOLE_HOUSE.description"),
      example: t("create.model.WHOLE_HOUSE.example"),
      icon: Home,
    },
  ];
  const form = useForm<RentalSetupFormValues>({
    resolver: zodResolver(
      useMemo(() => createRentalSetupSchema(locale === "en" ? "en" : "vi"), [locale]),
    ),
    defaultValues: {
      rentalModel: "MULTI_FLOOR",
      city: "",
      district: "",
      ward: "",
      roomAreaM2: 10,
      roomCapacity: 2,
      monthlyRent: 1_000_000,
      floorCount: 2,
      roomCountsByFloor: [2, 2],
      roomCount: 2,
    },
  });
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = form;
  // Plan room limit: warn before creating rooms the server would refuse (owners only).
  const isOwner = useAuthStore((state) => state.user?.roles?.includes("owner") ?? false);
  const subscription = useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    queryFn: getMySubscription,
    enabled: isOwner,
  });
  const quota = subscription.data?.data?.current;
  const floorCount = useWatch({ control, name: "floorCount" });
  const roomCountsByFloor = useWatch({ control, name: "roomCountsByFloor" });
  const roomCount = useWatch({ control, name: "roomCount" });
  const city = useWatch({ control, name: "city" });
  const ward = useWatch({ control, name: "ward" });
  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });
  const provinceOptions = useMemo(() => {
    const options = (provincesQuery.data ?? []).map((province) => ({
      value: province.code,
      label: province.name,
    }));
    if (city && !matchAddressOption(provincesQuery.data ?? [], city)) {
      options.push({ value: `custom:${city}`, label: city });
    }
    return options;
  }, [city, provincesQuery.data]);
  const communeOptions = useMemo(() => {
    const options = (communesQuery.data ?? []).map((commune) => ({
      value: commune.code,
      label: commune.name,
    }));
    if (ward && !matchAddressOption(communesQuery.data ?? [], ward)) {
      options.push({ value: `custom:${ward}`, label: ward });
    }
    return options;
  }, [communesQuery.data, ward]);

  const chooseModel = (model: RentalSetupType) => {
    setSelectedModel(model);
    setValue("rentalModel", model, { shouldValidate: true });
    setValue("roomAreaM2", 10);
    setValue("roomCapacity", 2);
    setValue("monthlyRent", 1_000_000);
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
          latitude: values.latitude ?? null,
          longitude: values.longitude ?? null,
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
      toast.success(t("create.createdToast", { name: values.name, count: rooms.length }));
      router.push(`/properties/${propertyId}`);
    } catch (error) {
      if (propertyId) {
        toast.warning(t("create.partialWarning"));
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
            {t("create.modelPickerTitle")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{t("create.modelPickerSubtitle")}</p>
        </div>
        <div data-rumi="property-model" className="grid gap-4 lg:grid-cols-3">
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
      ? (roomCountsByFloor ?? []).reduce((total, count) => total + (count ?? 0), 0)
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
        <ChevronLeft className="size-4" /> {t("create.rechooseModel")}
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
          <CardTitle>{t("create.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div data-rumi="property-name" className="sm:col-span-2">
            <Input
              label={t("form.rentalNameLabel")}
              placeholder={t("form.namePlaceholder")}
              error={errors.name?.message}
              {...register("name")}
            />
          </div>
          <MapAddressSearch
            focus={{ latitude, longitude }}
            onPlaceSelected={(place: MapAddressPlace) => {
              const province = matchAddressOption(provincesQuery.data ?? [], place.city);
              const wardOption =
                province?.code === provinceCode
                  ? matchAddressOption(communesQuery.data ?? [], place.ward)
                  : undefined;
              setProvinceCode(province?.code ?? "");
              setCommuneCode(wardOption?.code ?? "");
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
                    setProvinceCode("");
                    setCommuneCode("");
                    setValue("city", value.slice("custom:".length), {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    });
                    setValue("district", "", { shouldDirty: true });
                    setValue("ward", "", { shouldValidate: true });
                    return;
                  }
                  const province = provincesQuery.data?.find((item) => item.code === value);
                  setProvinceCode(value);
                  setCommuneCode("");
                  setValue("city", province?.name ?? "", {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                  setValue("district", "");
                  setValue("ward", "", { shouldValidate: true });
                }}
                placeholder={t("form.provincePlaceholder")}
                searchPlaceholder={t("form.provinceSearch")}
                emptyText={
                  provincesQuery.isError ? t("form.provinceLoadError") : t("form.noResults")
                }
                isLoading={provincesQuery.isLoading}
                error={errors.city?.message}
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
                required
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
                    setCommuneCode("");
                    setValue("ward", value.slice("custom:".length), {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    });
                    return;
                  }
                  const commune = communesQuery.data?.find((item) => item.code === value);
                  setCommuneCode(value);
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
                emptyText={
                  communesQuery.isError ? t("form.wardLoadError") : t("form.noResults")
                }
                isLoading={communesQuery.isLoading}
                error={errors.ward?.message}
                disabled={!provinceCode}
                clearable={false}
              />
            )}
          />
          <Input
            containerClassName="sm:col-span-2"
            label={t("form.detailAddressLabel")}
            placeholder={t("form.addressPlaceholder")}
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("create.locationTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <PropertyLocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(location) => {
              setValue("latitude", location.latitude, { shouldDirty: true });
              setValue("longitude", location.longitude, { shouldDirty: true });
            }}
          />
        </CardContent>
      </Card>

      <Card data-rumi="property-rooms">
        <CardHeader>
          <CardTitle>{t(`create.setupTitle.${selectedModel}`)}</CardTitle>
          <p className="text-sm text-slate-500">{t("create.setupNote")}</p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {selectedModel === "MULTI_FLOOR" ? (
            <>
              <Controller
                control={control}
                name="floorCount"
                render={({ field }) => (
                  <FormattedNumberInput
                    label={t("create.floorCountLabel")}
                    value={field.value}
                    min={2}
                    max={30}
                    step={1}
                    onValueChange={(value) => {
                      field.onChange(value);
                      if (!value || !Number.isInteger(value) || value < 1 || value > 30)
                        return;
                      const current = getValues("roomCountsByFloor") ?? [];
                      setValue(
                        "roomCountsByFloor",
                        Array.from({ length: value }, (_, index) => current[index] ?? 2),
                        { shouldValidate: true },
                      );
                    }}
                    error={errors.floorCount?.message}
                  />
                )}
              />
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
                <p className="text-sm font-semibold text-slate-900">
                  {t("create.roomsPerFloorTitle")} <span className="text-red-500">*</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">{t("create.roomsPerFloorNote")}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: floorCount ?? 0 }, (_, index) => (
                    <Controller
                      key={index}
                      control={control}
                      name={`roomCountsByFloor.${index}`}
                      render={({ field }) => (
                        <FormattedNumberInput
                          label={t("create.floorLabel", { floor: index + 1 })}
                          value={field.value}
                          onValueChange={field.onChange}
                          min={1}
                          max={50}
                          step={1}
                          suffix={t("labels.roomsSuffix")}
                          error={errors.roomCountsByFloor?.[index]?.message}
                        />
                      )}
                    />
                  ))}
                </div>
                {typeof errors.roomCountsByFloor?.message === "string" ? (
                  <p className="mt-2 text-xs text-red-600">
                    {errors.roomCountsByFloor.message}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
          {selectedModel === "ROW_HOUSE" ? (
            <Controller
              control={control}
              name="roomCount"
              render={({ field }) => (
                <FormattedNumberInput
                  label={t("create.roomCountLabel")}
                  value={field.value}
                  onValueChange={field.onChange}
                  min={1}
                  max={100}
                  step={1}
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
                  selectedModel === "WHOLE_HOUSE"
                    ? t("create.areaHouseLabel")
                    : t("create.areaRoomLabel")
                }
                value={field.value}
                onValueChange={field.onChange}
                min={1}
                max={1000}
                step={1}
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
                    ? t("create.capacityHouseLabel")
                    : t("create.capacityRoomLabel")
                }
                value={field.value}
                onValueChange={field.onChange}
                min={1}
                max={100}
                step={1}
                suffix={t("labels.peopleSuffix")}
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
                    ? t("create.rentHouseLabel")
                    : t("create.rentRoomLabel")
                }
                value={field.value}
                onValueChange={field.onChange}
                min={0}
                step={100_000}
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
            {selectedModel === "WHOLE_HOUSE" ? (
              <p>
                {t.rich("create.estimateWholeHouse", {
                  strong: (chunks) => <strong>{chunks}</strong>,
                })}
              </p>
            ) : (
              <p>
                {t.rich("create.estimateRooms", {
                  count: estimatedRooms,
                  strong: (chunks) => <strong>{chunks}</strong>,
                })}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {quota && estimatedRooms > quota.room_limit - quota.rooms_used && (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          {t("create.quotaExceeded", {
            left: Math.max(0, quota.room_limit - quota.rooms_used),
            limit: quota.room_limit,
          })}{" "}
          <Link href="/subscription" className="font-semibold underline">
            {t("create.quotaUpgrade")}
          </Link>
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/properties")}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          data-rumi="property-save"
          disabled={Boolean(quota && estimatedRooms > quota.room_limit - quota.rooms_used)}
          loading={isSubmitting || propertyMutation.isPending || buildingMutation.isPending}
        >
          {t("create.submit")}
        </Button>
      </div>
    </form>
  );
}
