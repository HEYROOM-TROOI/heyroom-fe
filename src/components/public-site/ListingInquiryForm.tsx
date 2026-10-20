"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  createPublicPropertyInquiry,
  type PublicProperty,
} from "@/lib/api/public-marketplace";
import { sortPublicListingRooms } from "@/lib/public-listing-room";
import { useAuthStore } from "@/lib/stores";

const rentalRequestSchema = z.object({
  roomId: z.string().uuid("Vui lòng chọn phòng muốn thuê."),
  contactName: z.string().trim().min(1, "Vui lòng nhập họ tên.").max(200),
  contactEmail: z.email("Email chưa đúng định dạng.").max(255),
  contactPhone: z
    .string()
    .trim()
    .min(8, "Số điện thoại cần ít nhất 8 ký tự.")
    .max(25)
    .regex(/^[+()\d\s.-]+$/, "Số điện thoại có ký tự không hợp lệ."),
  moveInDate: z.string().min(1, "Vui lòng chọn ngày muốn chuyển vào."),
  occupantCount: z.number().int().min(1, "Cần ít nhất 1 người ở.").max(50),
  message: z.string().max(3000, "Lời nhắn tối đa 3.000 ký tự."),
  handoffConsent: z
    .boolean()
    .refine((value) => value, "Bạn cần đồng ý để chủ nhà tiếp nhận hồ sơ thuê."),
});

type RentalRequest = z.infer<typeof rentalRequestSchema>;
type StoredDraft = { expiresAt: number; values: RentalRequest };
const DRAFT_TTL_MS = 30 * 60 * 1000;

function today(): string {
  const value = new Date();
  value.setMinutes(value.getMinutes() - value.getTimezoneOffset());
  return value.toISOString().slice(0, 10);
}

function draftKey(slug: string) {
  return `heyroom:rental-request:${slug}`;
}

function storeDraft(slug: string, values: RentalRequest) {
  sessionStorage.setItem(
    draftKey(slug),
    JSON.stringify({ expiresAt: Date.now() + DRAFT_TTL_MS, values } satisfies StoredDraft),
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
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [requestError, setRequestError] = useState("");
  const restored = useRef(false);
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
      roomId: sortedRooms[0]?.id ?? "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      moveInDate: "",
      occupantCount: 1,
      message: "",
      handoffConsent: false,
    },
  });
  const selectedRoom = sortedRooms.find((room) => room.id === watch("roomId"));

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
  }, [isHydrated, listing.slug, reset]);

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
    if (values.moveInDate < today()) {
      setRequestError("Ngày chuyển vào không thể nằm trong quá khứ.");
      return;
    }
    if (selectedRoom && values.occupantCount > selectedRoom.capacity) {
      setRequestError(`Phòng này phù hợp tối đa ${selectedRoom.capacity} người.`);
      return;
    }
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
        request_type: "RENTAL",
        contact_name: values.contactName.trim(),
        contact_email: values.contactEmail.trim(),
        contact_phone: values.contactPhone.trim(),
        move_in_date: values.moveInDate,
        occupant_count: values.occupantCount,
        handoff_consent: true,
        message: values.message.trim() || null,
      });
      if (!response.data?.id) throw new Error("Yêu cầu chưa nhận được mã xác nhận.");
      sessionStorage.removeItem(draftKey(listing.slug));
      setReceiptId(response.data.id);
    } catch (error) {
      setRequestError(
        (error as { message?: string }).message ||
          "Không gửi được yêu cầu. Vui lòng thử lại sau.",
      );
    }
  });

  if (receiptId)
    return (
      <div role="status" className="border border-emerald-200 bg-emerald-50 p-5">
        <CheckCircle2 className="size-6 text-emerald-700" />
        <h3 className="mt-3 font-semibold text-emerald-950">Đã gửi yêu cầu thuê phòng</h3>
        <p className="mt-1 text-sm leading-6 text-emerald-900">
          Mã yêu cầu: <span className="font-mono">{receiptId}</span>. Khi chủ nhà tiếp nhận, hồ
          sơ thuê chờ sẽ được tạo từ tài khoản của bạn. Phòng chỉ được ghi nhận đang thuê sau
          khi hoàn tất hợp đồng.
        </p>
        <Link
          href="/account/requests"
          className="mt-4 inline-block text-sm font-semibold text-emerald-950 underline underline-offset-4"
        >
          Theo dõi yêu cầu của tôi
        </Link>
      </div>
    );

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-5" noValidate>
      <label className="block text-sm font-medium text-slate-700">
        Phòng muốn thuê <span className="text-rose-600">*</span>
        <select
          {...roomField}
          onChange={(event) => {
            roomField.onChange(event);
            onRoomChange?.(event.target.value);
          }}
          required
          className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
        >
          {sortedRooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} · {new Intl.NumberFormat("vi-VN").format(room.monthly_rent)} ₫/tháng
              {room.area_m2 ? ` · ${room.area_m2} m²` : ""}
            </option>
          ))}
        </select>
        {errors.roomId && (
          <span role="alert" className="mt-1 block text-xs text-rose-700">
            {errors.roomId.message}
          </span>
        )}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {isHydrated && isAuthenticated && user ? (
          <div className="flex items-center justify-between gap-3 border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
            <p className="text-xs leading-5 text-slate-600">
              Dùng thông tin đã lưu trong tài khoản để điền nhanh form.
            </p>
            <button
              type="button"
              onClick={fillFromAccount}
              className="shrink-0 text-xs font-semibold text-[#123b70] hover:underline"
            >
              Điền từ tài khoản
            </button>
          </div>
        ) : null}
        <label className="text-sm font-medium text-slate-700">
          Họ và tên <span className="text-rose-600">*</span>
          <input
            {...register("contactName")}
            autoComplete="name"
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70]"
          />
          {errors.contactName && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactName.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Số điện thoại <span className="text-rose-600">*</span>
          <input
            {...register("contactPhone")}
            type="tel"
            autoComplete="tel"
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70]"
          />
          {errors.contactPhone && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactPhone.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Email <span className="text-rose-600">*</span>
          <input
            {...register("contactEmail")}
            type="email"
            autoComplete="email"
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70]"
          />
          {errors.contactEmail && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactEmail.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Ngày muốn chuyển vào <span className="text-rose-600">*</span>
          <input
            {...register("moveInDate")}
            type="date"
            lang="vi-VN"
            min={today()}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70]"
          />
          {errors.moveInDate && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.moveInDate.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Số người ở <span className="text-rose-600">*</span>
          <input
            {...register("occupantCount", { valueAsNumber: true })}
            type="number"
            min={1}
            max={selectedRoom?.capacity ?? 50}
            step={1}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70]"
          />
          {errors.occupantCount && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.occupantCount.message}
            </span>
          )}
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Lời nhắn (không bắt buộc)
        <Textarea
          {...register("message")}
          rows={4}
          maxLength={3000}
          placeholder="Điều bạn muốn chủ nhà biết trước khi tiếp nhận yêu cầu…"
        />
        {errors.message && (
          <span role="alert" className="mt-1 block text-xs text-rose-700">
            {errors.message.message}
          </span>
        )}
      </label>
      <label className="flex cursor-pointer items-start gap-3 border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
        <input
          {...register("handoffConsent")}
          type="checkbox"
          className="mt-1 size-4 accent-[#123b70]"
        />
        <span>
          Tôi đồng ý để chủ nhà dùng thông tin tài khoản này tạo hồ sơ người thuê ở trạng thái
          chờ nếu yêu cầu được tiếp nhận. Việc này chưa giữ phòng và chưa tạo quan hệ thuê cho
          đến khi hợp đồng hoàn tất.
        </span>
      </label>
      {errors.handoffConsent && (
        <p role="alert" className="text-xs text-rose-700">
          {errors.handoffConsent.message}
        </p>
      )}
      {requestError && (
        <p
          role="alert"
          className="border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
        >
          {requestError}
        </p>
      )}
      {isHydrated && !isAuthenticated ? (
        <div className="flex items-start gap-3 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
          <p>
            Cần đăng nhập để gửi và theo dõi yêu cầu. Bạn chưa cần cung cấp giấy tờ tùy thân ở
            bước này.
          </p>
        </div>
      ) : null}
      <Button
        type="submit"
        disabled={isSubmitting || !listing.rooms.length || !isHydrated}
        className="min-h-11"
      >
        <KeyRound className="mr-2 size-4" />
        {isSubmitting
          ? "Đang gửi…"
          : !isAuthenticated
            ? "Đăng nhập và gửi yêu cầu thuê"
            : "Gửi yêu cầu thuê phòng"}
      </Button>
    </form>
  );
}
