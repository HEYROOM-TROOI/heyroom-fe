"use client";

import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, ChevronDown, KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  createPublicPropertyInquiry,
  type PublicProperty,
} from "@/lib/api/public-marketplace";
import { sortPublicListingRooms } from "@/lib/public-listing-room";
import { useAuthStore } from "@/lib/stores";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

/** Validation message maps keyed by locale (vi is the source of truth). */
const RENTAL_REQUEST_MESSAGES = {
  vi: {
    roomRequired: "Vui lòng chọn phòng muốn thuê.",
    nameRequired: "Vui lòng nhập họ tên.",
    emailInvalid: "Email chưa đúng định dạng.",
    phoneMin: "Số điện thoại cần ít nhất 8 ký tự.",
    phoneInvalid: "Số điện thoại có ký tự không hợp lệ.",
    messageMax: "Lời nhắn tối đa 3.000 ký tự.",
    preferredTimeRequired: "Vui lòng chọn thời gian muốn xem phòng.",
    preferredTimeFuture: "Thời gian xem cần cách ít nhất 1 giờ kể từ bây giờ.",
  },
  en: {
    roomRequired: "Please choose the room you want to rent.",
    nameRequired: "Please enter your full name.",
    emailInvalid: "Email address is not valid.",
    phoneMin: "Phone number needs at least 8 characters.",
    phoneInvalid: "Phone number contains invalid characters.",
    messageMax: "Message can be at most 3,000 characters.",
    preferredTimeRequired: "Please pick a viewing time.",
    preferredTimeFuture: "The viewing time must be at least 1 hour from now.",
  },
} as const;

type RentalRequestMessageKey = keyof (typeof RENTAL_REQUEST_MESSAGES)["vi"];

function createRentalRequestSchema(messages: Record<RentalRequestMessageKey, string>) {
  return z
    .object({
      requestType: z.enum(["RENTAL", "VIEWING"]),
      roomId: z.string().uuid(messages.roomRequired),
      contactName: z.string().trim().min(1, messages.nameRequired).max(200),
      contactEmail: z.email(messages.emailInvalid).max(255),
      contactPhone: z
        .string()
        .trim()
        .min(8, messages.phoneMin)
        .max(25)
        .regex(/^[+()\d\s.-]+$/, messages.phoneInvalid),
      preferredTime: z.string(),
      moveInDate: z.string(),
      occupants: z.string(),
      message: z.string().max(3000, messages.messageMax),
    })
    .superRefine((value, ctx) => {
      if (value.requestType !== "VIEWING") return;
      if (!value.preferredTime) {
        ctx.addIssue({
          code: "custom",
          path: ["preferredTime"],
          message: messages.preferredTimeRequired,
        });
        return;
      }
      // datetime-local holds Asia/Ho_Chi_Minh wall time; VIEWING must be ≥ 1h out.
      const at = new Date(`${value.preferredTime}:00+07:00`);
      if (Number.isNaN(at.getTime()) || at.getTime() < Date.now() + 60 * 60 * 1000) {
        ctx.addIssue({
          code: "custom",
          path: ["preferredTime"],
          message: messages.preferredTimeFuture,
        });
      }
    });
}

type RentalRequest = z.infer<ReturnType<typeof createRentalRequestSchema>>;
type StoredDraft = { expiresAt: number; values: RentalRequest };
const DRAFT_TTL_MS = 30 * 60 * 1000;

function draftKey(slug: string) {
  return `heyroom:rental-request:${slug}`;
}

function storeDraft(slug: string, values: RentalRequest) {
  sessionStorage.setItem(
    draftKey(slug),
    JSON.stringify({ expiresAt: Date.now() + DRAFT_TTL_MS, values } satisfies StoredDraft),
  );
}

/** One look for every box in this form. 16px text on phones keeps iOS from zooming in on focus. */
const control =
  "mt-2 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3.5 text-base text-slate-900 shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-slate-500 hover:border-slate-400 focus:border-[#123b70] focus:ring-4 focus:ring-[#123b70]/10 aria-invalid:border-rose-500 aria-invalid:focus:ring-rose-500/15 motion-reduce:transition-none sm:text-sm";
const box = `${control} h-12`;

function Field({
  label,
  required,
  error,
  className,
  children,
  ...rest
}: ComponentProps<"label"> & { label: string; required?: boolean; error?: string }) {
  return (
    <label className={cn("block text-sm font-medium text-slate-700", className)} {...rest}>
      {label} {required && <span className="text-rose-600">*</span>}
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-xs text-rose-700">
          {error}
        </span>
      )}
    </label>
  );
}

export function ListingInquiryForm({
  listing,
  selectedRoomId,
  onRoomChange,
}: {
  listing: PublicProperty;
  selectedRoomId?: string;
  onRoomChange?: (roomId: string) => void;
}) {
  const sortedRooms = useMemo(() => sortPublicListingRooms(listing.rooms), [listing.rooms]);
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("public.inquiryForm");
  const locale = useLocale() as AppLocale;
  const fmt = useFormat();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [requestError, setRequestError] = useState("");
  const restored = useRef(false);
  const rentalRequestSchema = useMemo(
    () =>
      createRentalRequestSchema(RENTAL_REQUEST_MESSAGES[locale] ?? RENTAL_REQUEST_MESSAGES.vi),
    [locale],
  );
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RentalRequest>({
    resolver: zodResolver(rentalRequestSchema),
    mode: "onBlur",
    defaultValues: {
      requestType: "RENTAL",
      roomId: sortedRooms[0]?.id ?? "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      preferredTime: "",
      moveInDate: "",
      occupants: "",
      message: "",
    },
  });
  const requestType = watch("requestType");
  useEffect(() => {
    if (restored.current || !isHydrated) return;
    restored.current = true;
    try {
      const raw = sessionStorage.getItem(draftKey(listing.slug));
      if (!raw) return;
      const stored = JSON.parse(raw) as StoredDraft;
      const parsed = rentalRequestSchema.safeParse(stored.values);
      if (stored.expiresAt > Date.now() && parsed.success) reset(parsed.data);
      else sessionStorage.removeItem(draftKey(listing.slug));
    } catch {
      sessionStorage.removeItem(draftKey(listing.slug));
    }
  }, [isHydrated, listing.slug, rentalRequestSchema, reset]);

  useEffect(() => {
    if (!isHydrated || !isAuthenticated || !user) return;
    if (!getValues("contactName")) setValue("contactName", user.fullName || "");
    if (!getValues("contactEmail")) setValue("contactEmail", user.email || "");
    if (!getValues("contactPhone")) setValue("contactPhone", user.phone || "");
  }, [getValues, isAuthenticated, isHydrated, setValue, user]);

  useEffect(() => {
    if (selectedRoomId && sortedRooms.some((room) => room.id === selectedRoomId)) {
      setValue("roomId", selectedRoomId, { shouldValidate: true });
    }
  }, [selectedRoomId, setValue, sortedRooms]);

  function fillFromAccount() {
    if (!isAuthenticated || !user) return;
    setValue("contactName", user.fullName || "", { shouldValidate: true });
    setValue("contactEmail", user.email || "", { shouldValidate: true });
    setValue("contactPhone", user.phone || "", { shouldValidate: true });
  }

  const roomField = register("roomId");

  const onSubmit = handleSubmit(async (values) => {
    setRequestError("");
    if (!isHydrated) return;
    if (!isAuthenticated || !user) {
      storeDraft(listing.slug, values);
      router.push(`/login?returnTo=${encodeURIComponent(`${pathname}#gui-yeu-cau`)}`);
      return;
    }
    try {
      const response = await createPublicPropertyInquiry({
        property_id: listing.id,
        room_id: values.roomId,
        request_type: values.requestType,
        preferred_at:
          values.requestType === "VIEWING"
            ? new Date(`${values.preferredTime}:00+07:00`).toISOString()
            : undefined,
        contact_name: values.contactName.trim(),
        contact_email: values.contactEmail.trim(),
        contact_phone: values.contactPhone.trim(),
        ...(values.requestType === "RENTAL" && values.moveInDate
          ? { move_in_date: values.moveInDate }
          : {}),
        ...(values.requestType === "RENTAL" && Number(values.occupants) > 0
          ? { occupant_count: Number(values.occupants) }
          : {}),
        message: values.message.trim() || null,
      });
      if (!response.data?.id) throw new Error(t("missingReceiptId"));
      sessionStorage.removeItem(draftKey(listing.slug));
      setReceiptId(response.data.id);
    } catch (error) {
      setRequestError((error as { message?: string }).message || t("submitFailed"));
    }
  });

  if (receiptId)
    return (
      <div
        role="status"
        data-rumi="inquiry-done"
        className="rounded-md border border-emerald-200 bg-emerald-50 p-5"
      >
        <CheckCircle2 className="size-6 text-emerald-700" />
        <h3 className="mt-3 font-semibold text-emerald-950">
          {t(requestType === "VIEWING" ? "successViewingTitle" : "successTitle")}
        </h3>
        <p className="mt-1 text-sm leading-6 text-emerald-900">
          {t.rich("successBody", {
            id: receiptId.slice(0, 8).toUpperCase(),
            mono: (chunks) => <span className="font-mono">{chunks}</span>,
          })}
        </p>
        <Link
          href="/account/rentals"
          className="mt-4 inline-block text-sm font-semibold text-emerald-950 underline underline-offset-4"
        >
          {t("trackRequest")}
        </Link>
      </div>
    );

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-5" noValidate>
      <fieldset data-rumi="inquiry-type">
        <legend className="text-sm font-medium text-slate-700">{t("typeLabel")}</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 sm:gap-4">
          {(["RENTAL", "VIEWING"] as const).map((type) => (
            <label
              key={type}
              data-rumi={type === "VIEWING" ? "inquiry-viewing" : undefined}
              className={cn(
                "flex h-12 cursor-pointer items-center gap-2.5 rounded-md border px-3.5 text-sm font-medium shadow-xs transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#123b70]/15 motion-reduce:transition-none",
                requestType === type
                  ? "border-[#123b70] bg-[#edf3fb] text-[#123b70]"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400",
              )}
            >
              <input
                {...register("requestType")}
                type="radio"
                value={type}
                className="size-4 accent-[#123b70] outline-none"
              />
              {t(type === "RENTAL" ? "typeRental" : "typeViewing")}
            </label>
          ))}
        </div>
      </fieldset>
      {requestType === "VIEWING" && (
        <Field
          data-rumi="inquiry-time"
          label={t("preferredTimeLabel")}
          required
          error={errors.preferredTime?.message}
        >
          <input
            {...register("preferredTime")}
            type="datetime-local"
            aria-invalid={!!errors.preferredTime}
            className={box}
          />
        </Field>
      )}
      {requestType === "RENTAL" && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Field label={t("moveInDateLabel")}>
            <input
              {...register("moveInDate")}
              type="date"
              min={new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10)}
              className={box}
            />
          </Field>
          <Field label={t("occupantsLabel")}>
            <input
              {...register("occupants")}
              type="number"
              min={1}
              max={20}
              inputMode="numeric"
              className={box}
            />
          </Field>
        </div>
      )}
      <Field
        data-rumi="inquiry-room"
        label={t("roomLabel")}
        required
        error={errors.roomId?.message}
      >
        <span className="relative block">
          <select
            {...roomField}
            onChange={(event) => {
              roomField.onChange(event);
              onRoomChange?.(event.target.value);
            }}
            required
            aria-invalid={!!errors.roomId}
            className={cn(box, "cursor-pointer appearance-none truncate pr-10")}
          >
            {sortedRooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} · {fmt.number(room.monthly_rent)} {t("perMonth")}
                {room.area_m2 ? ` · ${room.area_m2} m²` : ""}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 bottom-4 size-4 text-slate-500"
            aria-hidden="true"
          />
        </span>
      </Field>
      <div data-rumi="inquiry-contact" className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        {isHydrated && isAuthenticated && user ? (
          <div className="flex items-center justify-between gap-3 rounded-md bg-[#edf3fb] px-4 py-3 sm:col-span-2">
            <p className="text-xs leading-5 text-slate-700">{t("autofillHint")}</p>
            <button
              type="button"
              onClick={fillFromAccount}
              className="shrink-0 text-xs font-semibold text-[#123b70] hover:underline"
            >
              {t("autofillButton")}
            </button>
          </div>
        ) : null}
        <Field label={t("nameLabel")} required error={errors.contactName?.message}>
          <input
            {...register("contactName")}
            autoComplete="name"
            aria-invalid={!!errors.contactName}
            className={box}
          />
        </Field>
        <Field label={t("phoneLabel")} required error={errors.contactPhone?.message}>
          <input
            {...register("contactPhone")}
            type="tel"
            autoComplete="tel"
            aria-invalid={!!errors.contactPhone}
            className={box}
          />
        </Field>
        <Field
          label={t("emailLabel")}
          required
          error={errors.contactEmail?.message}
          className="sm:col-span-2"
        >
          <input
            {...register("contactEmail")}
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.contactEmail}
            className={box}
          />
        </Field>
      </div>
      <Field label={t("messageLabel")} error={errors.message?.message}>
        <textarea
          {...register("message")}
          rows={4}
          maxLength={3000}
          placeholder={t("messagePlaceholder")}
          aria-invalid={!!errors.message}
          className={cn(control, "block min-h-28 resize-y py-3 leading-6")}
        />
      </Field>
      {requestError && (
        <p
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {requestError}
        </p>
      )}
      {isHydrated && !isAuthenticated ? (
        <div className="flex items-start gap-3 rounded-md bg-[#edf3fb] px-4 py-3 text-sm leading-6 text-slate-700">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
          <p>{t("loginNote")}</p>
        </div>
      ) : null}
      <Button
        type="submit"
        data-rumi="inquiry-submit"
        disabled={isSubmitting || !listing.rooms.length || !isHydrated}
        className="h-12 w-full rounded-md bg-[#123b70] px-6 text-sm font-semibold text-white hover:bg-[#0d2f5b] sm:w-auto"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        {isSubmitting
          ? t("submitting")
          : !isAuthenticated
            ? t("submitLogin")
            : t(requestType === "VIEWING" ? "submitViewing" : "submit")}
      </Button>
    </form>
  );
}
