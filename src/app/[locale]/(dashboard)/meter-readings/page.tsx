"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Check, Droplets, ImagePlus, Send, Undo2, Zap } from "lucide-react";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { getBillingProperties } from "@/lib/api/billing";
import {
  listMeterReadings,
  meterKeys,
  periodOf,
  reviewMeterReading,
  submitMeterReading,
  type MeterRoom,
  type MeterState,
  type MeterType,
} from "@/lib/api/meter-readings";
import { cn } from "@/lib/utils";
import { getFileUrl } from "@/lib/utils/file-url";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores/auth.store";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PERIOD_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Owner: record or approve meter readings per room. Tenant: photograph the meters and send the numbers. */
export default function MeterReadingsPage() {
  const t = useTranslations("billing.meters");
  const user = useAuthStore((state) => state.user);
  const isTenant = (user?.primaryRole ?? user?.role) === "tenant";
  const searchParams = useSearchParams();
  const [propertyId, setPropertyId] = useState(() => {
    const value = searchParams.get("property_id");
    return value && UUID_RE.test(value) ? value : "";
  });
  const [period, setPeriod] = useState(() => {
    const value = searchParams.get("period");
    return value && PERIOD_RE.test(value) ? value : periodOf(0);
  });
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
    enabled: !isTenant,
  });
  const propertyOptions = useMemo(
    () => (properties.data?.data?.rows ?? []).map((p) => ({ value: p.id, label: p.name })),
    [properties.data],
  );
  const effectiveProperty = isTenant ? "" : propertyId || propertyOptions[0]?.value || "";
  const list = useQuery({
    queryKey: meterKeys.list(effectiveProperty || "mine", period),
    queryFn: () =>
      listMeterReadings({
        period,
        ...(effectiveProperty ? { property_id: effectiveProperty } : {}),
      }),
    enabled: isTenant || Boolean(effectiveProperty),
  });
  const rows = list.data?.data?.rows ?? [];
  const pendingCount = rows.reduce(
    (sum, row) => sum + (row.electricity.pending ? 1 : 0) + (row.water?.pending ? 1 : 0),
    0,
  );
  const missing = rows.reduce(
    (sum, row) =>
      sum + (row.electricity.current ? 0 : 1) + (row.water && !row.water.current ? 1 : 0),
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={isTenant ? t("descriptionTenant") : t("description")}
      />
      <section className="flex flex-wrap items-end gap-4 rounded-2xl border bg-white p-5">
        {!isTenant && (
          <div className="w-full max-w-xs">
            <Select
              label={t("property")}
              options={propertyOptions}
              value={effectiveProperty}
              onValueChange={setPropertyId}
              placeholder={t("propertyPlaceholder")}
            />
          </div>
        )}
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
          {t("period")}
          <input
            type="month"
            value={period}
            max={periodOf(0)}
            onChange={(event) => event.target.value && setPeriod(event.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
          />
        </label>
        {!isTenant && rows.length > 0 && (
          <div className="ml-auto flex gap-2">
            <Badge variant={missing ? "warning" : "success"}>
              {missing ? t("missing", { count: missing }) : t("complete")}
            </Badge>
            {pendingCount > 0 && (
              <Badge variant="info">{t("pendingCount", { count: pendingCount })}</Badge>
            )}
          </div>
        )}
      </section>

      {list.isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-white px-6 py-12 text-center text-sm text-slate-500">
          {isTenant ? t("emptyTenant") : t("empty")}
        </p>
      ) : isTenant ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((row) => (
            <TenantRoom key={row.room_id} row={row} period={period} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-white">
          <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 border-b bg-slate-50 px-5 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase md:grid">
            <span>{t("room")}</span>
            <span className="flex items-center gap-1.5">
              <Zap className="size-3.5 text-amber-500" aria-hidden />
              {t("electricity")}
            </span>
            <span className="flex items-center gap-1.5">
              <Droplets className="size-3.5 text-sky-500" aria-hidden />
              {t("water")}
            </span>
          </div>
          <ul className="divide-y">
            {rows.map((row) => (
              <li
                key={row.room_id}
                className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{row.room_name}</p>
                  <p className="truncate text-xs text-slate-500">{row.resident_name}</p>
                </div>
                <OwnerMeter
                  row={row}
                  type="ELECTRICITY"
                  state={row.electricity}
                  period={period}
                />
                {row.water ? (
                  <OwnerMeter row={row} type="WATER" state={row.water} period={period} />
                ) : (
                  <p className="text-xs text-slate-500 md:pt-2">{t("perPerson")}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["/api/v1/meter-readings"] });
}

function Usage({
  state,
  value,
  unit,
}: {
  state: MeterState;
  value: number | null;
  unit: string;
}) {
  const t = useTranslations("billing.meters");
  const previous = state.previous?.value;
  if (previous == null || value == null)
    return <span className="text-xs text-slate-400">{t("noPrevious")}</span>;
  const used = Math.round((value - previous) * 1000) / 1000;
  return (
    <span
      className={cn("text-xs", used < 0 ? "font-semibold text-rose-600" : "text-slate-500")}
    >
      {t("usage", { previous, used, unit })}
    </span>
  );
}

function previousPeriodOf(period: string): string {
  const [y, m] = period.split("-").map(Number) as [number, number];
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

/** First bill after move-in: the start reading is recorded as the previous period's closing value. */
function StartReading({
  row,
  type,
  period,
}: {
  row: MeterRoom;
  type: MeterType;
  period: string;
}) {
  const t = useTranslations("billing.meters");
  const invalidate = useInvalidate();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const save = useMutation({
    mutationFn: () =>
      submitMeterReading({
        room_id: row.room_id,
        period: previousPeriodOf(period),
        meter_type: type,
        reading_value: Number(value),
        note: "Chỉ số đầu kỳ",
      }),
    onSuccess: async () => {
      toast.success(t("saved"));
      setOpen(false);
      await invalidate();
    },
    onError: (error) => toast.apiError(error, t("saveError")),
  });
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-semibold text-[#123b70] hover:underline"
      >
        {t("addStart")}
      </button>
    );
  return (
    <span className="flex items-center gap-1.5">
      <input
        type="number"
        min={0}
        step="any"
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t("startPlaceholder")}
        className="h-8 w-28 rounded-lg border border-slate-300 px-2 text-xs"
        aria-label={t("startPlaceholder")}
      />
      <Button
        size="sm"
        variant="outline"
        disabled={value === "" || save.isPending}
        onClick={() => save.mutate()}
      >
        {t("save")}
      </Button>
    </span>
  );
}

function OwnerMeter({
  row,
  type,
  state,
  period,
}: {
  row: MeterRoom;
  type: MeterType;
  state: MeterState;
  period: string;
}) {
  const t = useTranslations("billing.meters");
  const invalidate = useInvalidate();
  const unit = type === "ELECTRICITY" ? "kWh" : "m³";
  const [value, setValue] = useState<string>("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const shown = value !== "" ? Number(value) : (state.current?.value ?? null);
  const record = useMutation({
    mutationFn: () =>
      submitMeterReading({
        room_id: row.room_id,
        period,
        meter_type: type,
        reading_value: Number(value),
      }),
    onSuccess: async () => {
      toast.success(t("saved"));
      setValue("");
      await invalidate();
    },
    onError: (error) => toast.apiError(error, t("saveError")),
  });
  const review = useMutation({
    mutationFn: (body: {
      decision: "APPROVE" | "REJECT";
      reason?: string;
      corrected_value?: number;
    }) => reviewMeterReading(state.pending!.id, body),
    onSuccess: async () => {
      toast.success(t("reviewed"));
      setRejecting(false);
      setReason("");
      setValue("");
      await invalidate();
    },
    onError: (error) => toast.apiError(error, t("saveError")),
  });
  return (
    <div className="space-y-2">
      {state.pending ? (
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3">
          <div className="flex items-start gap-3">
            {state.pending.photo_file_id && (
              <a
                href={getFileUrl(state.pending.photo_file_id)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
                <img
                  src={getFileUrl(state.pending.photo_file_id)}
                  alt={t("photoAlt")}
                  className="size-14 rounded-lg border object-cover"
                />
              </a>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs text-sky-800">
                {t("tenantSent", { name: state.pending.created_by_name ?? "" })}
              </p>
              <input
                type="number"
                min={0}
                step="any"
                value={value === "" ? String(state.pending.value) : value}
                onChange={(event) => setValue(event.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold"
                aria-label={t("valueLabel", { unit })}
              />
              <Usage
                state={state}
                value={value === "" ? state.pending.value : Number(value)}
                unit={unit}
              />
              {!state.previous && (
                <div className="mt-1">
                  <StartReading row={row} type={type} period={period} />
                </div>
              )}
            </div>
          </div>
          {rejecting ? (
            <div className="mt-2 flex gap-2">
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={t("reasonPlaceholder")}
                className="h-8 min-w-0 flex-1 rounded-lg border border-slate-300 px-2 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                disabled={reason.trim().length < 5 || review.isPending}
                onClick={() => review.mutate({ decision: "REJECT", reason: reason.trim() })}
              >
                {t("return")}
              </Button>
            </div>
          ) : (
            <div className="mt-2 flex justify-end gap-2">
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Undo2 className="size-3.5" />}
                onClick={() => setRejecting(true)}
              >
                {t("return")}
              </Button>
              <Button
                size="sm"
                leftIcon={<Check className="size-3.5" />}
                loading={review.isPending}
                onClick={() =>
                  review.mutate({
                    decision: "APPROVE",
                    ...(value !== "" && Number(value) !== state.pending!.value
                      ? { corrected_value: Number(value) }
                      : {}),
                  })
                }
              >
                {t("approve")}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              step="any"
              placeholder={state.current ? String(state.current.value) : t("enterValue")}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && value !== "" && record.mutate()}
              className={cn(
                "h-9 w-full max-w-[160px] rounded-lg border px-2 text-sm",
                state.current
                  ? "border-emerald-300 bg-emerald-50/50"
                  : "border-amber-300 bg-amber-50/50",
              )}
              aria-label={t("valueLabel", { unit })}
            />
            <span className="text-xs text-slate-500">{unit}</span>
            {value !== "" && (
              <Button size="sm" loading={record.isPending} onClick={() => record.mutate()}>
                {t("save")}
              </Button>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {state.current ? (
              <Badge variant="success">{t("recorded", { value: state.current.value })}</Badge>
            ) : (
              <Badge variant="warning">{t("notRecorded")}</Badge>
            )}
            <Usage state={state} value={shown} unit={unit} />
            {!state.previous && <StartReading row={row} type={type} period={period} />}
          </div>
        </div>
      )}
    </div>
  );
}

function TenantRoom({ row, period }: { row: MeterRoom; period: string }) {
  const t = useTranslations("billing.meters");
  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="font-semibold text-slate-900">
        {row.room_name} · {row.property_name}
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">{t("tenantHint")}</p>
      <div className="mt-4 space-y-4">
        <TenantMeter row={row} type="ELECTRICITY" state={row.electricity} period={period} />
        {row.water ? (
          <TenantMeter row={row} type="WATER" state={row.water} period={period} />
        ) : (
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            {t("perPersonTenant")}
          </p>
        )}
      </div>
    </section>
  );
}

function TenantMeter({
  row,
  type,
  state,
  period,
}: {
  row: MeterRoom;
  type: MeterType;
  state: MeterState;
  period: string;
}) {
  const t = useTranslations("billing.meters");
  const invalidate = useInvalidate();
  const unit = type === "ELECTRICITY" ? "kWh" : "m³";
  const [value, setValue] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const send = useMutation({
    mutationFn: () =>
      submitMeterReading({
        room_id: row.room_id,
        period,
        meter_type: type,
        reading_value: Number(value),
        photo_file_id: photo,
      }),
    onSuccess: async () => {
      toast.success(t("sent"));
      setValue("");
      setPhoto(null);
      await invalidate();
    },
    onError: (error) => toast.apiError(error, t("saveError")),
  });
  const Icon = type === "ELECTRICITY" ? Zap : Droplets;
  const locked = Boolean(state.current);
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Icon
            className={cn(
              "size-4",
              type === "ELECTRICITY" ? "text-amber-500" : "text-sky-500",
            )}
            aria-hidden
          />
          {type === "ELECTRICITY" ? t("electricity") : t("water")}
        </p>
        {state.current ? (
          <Badge variant="success">{t("approvedValue", { value: state.current.value })}</Badge>
        ) : state.pending ? (
          <Badge variant="info">{t("waitingOwner", { value: state.pending.value })}</Badge>
        ) : (
          <Badge variant="warning">{t("notSent")}</Badge>
        )}
      </div>
      {state.previous && (
        <p className="mt-1 text-xs text-slate-500">
          {t("previousValue", { value: state.previous.value, unit })}
        </p>
      )}
      {!state.pending && state.rejected && !locked && (
        <p className="mt-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-800">
          {t("returned", { reason: state.rejected.reject_reason ?? "" })}
        </p>
      )}
      {!locked && (
        <div className="mt-3 space-y-3">
          <div data-rumi="meter-value" className="flex w-fit items-center gap-2">
            <input
              type="number"
              min={state.previous?.value ?? 0}
              step="any"
              inputMode="decimal"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={state.pending ? String(state.pending.value) : t("enterValue")}
              className="h-10 w-full max-w-[180px] rounded-lg border border-slate-300 px-3 text-sm"
              aria-label={t("valueLabel", { unit })}
            />
            <span className="text-xs text-slate-500">{unit}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- private file served by our API
              <img
                src={getFileUrl(photo)}
                alt={t("photoAlt")}
                className="size-16 rounded-lg border object-cover"
              />
            ) : null}
            <label
              data-rumi="meter-photo"
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-sm text-slate-600 hover:border-[#123b70]/50",
                uploading && "opacity-60",
              )}
            >
              {photo ? (
                <ImagePlus className="size-4" aria-hidden />
              ) : (
                <Camera className="size-4" aria-hidden />
              )}{" "}
              {uploading ? t("uploading") : photo ? t("retake") : t("takePhoto")}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                disabled={uploading}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploading(true);
                  try {
                    const uploaded = await uploadMultipleFiles({
                      files: [file],
                      title: `Đồng hồ ${type === "ELECTRICITY" ? "điện" : "nước"} ${period}`,
                    });
                    setPhoto(uploaded.data?.[0]?.id ?? null);
                  } catch (error) {
                    toast.apiError(error, t("uploadError"));
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            <Button
              data-rumi="meter-send"
              leftIcon={<Send className="size-4" />}
              loading={send.isPending}
              disabled={value === "" || !photo || uploading}
              onClick={() => send.mutate()}
            >
              {state.pending ? t("resend") : t("send")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
