"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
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

const inquiryDraftSchema = z
  .object({
    requestType: z.enum(["VIEWING", "RENTAL"]),
    roomId: z.string().uuid("Vui lòng chọn phòng muốn hỏi."),
    contactName: z.string().trim().min(1, "Vui lòng nhập họ tên.").max(200),
    contactEmail: z.email("Email chưa đúng định dạng.").max(255),
    contactPhone: z
      .string()
      .trim()
      .min(8, "Số điện thoại cần ít nhất 8 ký tự.")
      .max(25, "Số điện thoại quá dài.")
      .regex(/^[+()\d\s.-]+$/, "Số điện thoại có ký tự không hợp lệ."),
    preferredAt: z.string(),
    message: z.string().max(3000, "Lời nhắn tối đa 3.000 ký tự."),
  })
  .superRefine((values, context) => {
    if (values.requestType === "VIEWING" && !values.preferredAt) {
      context.addIssue({
        code: "custom",
        path: ["preferredAt"],
        message: "Chọn thời gian dự kiến đến xem.",
      });
    }
    if (values.preferredAt && new Date(values.preferredAt).getTime() <= Date.now()) {
      context.addIssue({
        code: "custom",
        path: ["preferredAt"],
        message: "Thời gian cần nằm trong tương lai.",
      });
    }
  });

type InquiryDraft = z.infer<typeof inquiryDraftSchema>;
type StoredDraft = { expiresAt: number; values: InquiryDraft };
const DRAFT_TTL_MS = 30 * 60 * 1000;

function localDateTimeMinimum(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function draftKey(slug: string) {
  return `heyroom:property-inquiry:${slug}`;
}

function storeInquiryDraft(slug: string, values: InquiryDraft) {
  const draft: StoredDraft = { expiresAt: Date.now() + DRAFT_TTL_MS, values };
  sessionStorage.setItem(draftKey(slug), JSON.stringify(draft));
}

export function ListingInquiryForm({ listing }: { listing: PublicProperty }) {
  const sortedRooms = sortPublicListingRooms(listing.rooms);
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
    formState: { errors, isSubmitting },
  } = useForm<InquiryDraft>({
    resolver: zodResolver(inquiryDraftSchema),
    mode: "onBlur",
    defaultValues: {
      requestType: "VIEWING",
      roomId: sortedRooms[0]?.id ?? "",
      contactName: user?.fullName ?? "",
      contactEmail: user?.email ?? "",
      contactPhone: user?.phone ?? "",
      preferredAt: "",
      message: "",
    },
  });

  useEffect(() => {
    if (restored.current || !isHydrated) return;
    restored.current = true;
    try {
      const raw = sessionStorage.getItem(draftKey(listing.slug));
      if (!raw) return;
      const stored = JSON.parse(raw) as StoredDraft;
      if (stored.expiresAt <= Date.now()) {
        sessionStorage.removeItem(draftKey(listing.slug));
        return;
      }
      const parsed = inquiryDraftSchema.safeParse(stored.values);
      if (parsed.success) reset(parsed.data);
    } catch {
      sessionStorage.removeItem(draftKey(listing.slug));
    }
  }, [isHydrated, listing.slug, reset]);

  useEffect(() => {
    if (!user) return;
    if (!getValues("contactName")) setValue("contactName", user.fullName || "");
    if (!getValues("contactEmail")) setValue("contactEmail", user.email || "");
    if (!getValues("contactPhone")) setValue("contactPhone", user.phone || "");
  }, [getValues, setValue, user]);

  const onSubmit = handleSubmit(async (values) => {
    setRequestError("");
    if (!isHydrated) {
      setRequestError("Đang kiểm tra phiên đăng nhập. Vui lòng thử lại sau giây lát.");
      return;
    }
    if (!isAuthenticated || !user) {
      storeInquiryDraft(listing.slug, values);
      const returnTo = `${pathname}#gui-yeu-cau`;
      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }

    try {
      const response = await createPublicPropertyInquiry({
        property_id: listing.id,
        room_id: values.roomId,
        request_type: values.requestType,
        contact_name: values.contactName.trim(),
        contact_email: values.contactEmail.trim(),
        contact_phone: values.contactPhone.trim(),
        ...(values.preferredAt
          ? { preferred_at: new Date(values.preferredAt).toISOString() }
          : {}),
        message: values.message.trim() || null,
      });
      if (!response.data?.id) throw new Error("Yêu cầu chưa nhận được mã xác nhận.");
      sessionStorage.removeItem(draftKey(listing.slug));
      setReceiptId(response.data.id);
    } catch (error) {
      const detail = error as { message?: string };
      setRequestError(detail.message || "Không gửi được yêu cầu. Vui lòng thử lại sau.");
    }
  });

  if (receiptId) {
    return (
      <div role="status" className="border border-emerald-200 bg-emerald-50 p-5">
        <CheckCircle2 className="size-6 text-emerald-700" />
        <h3 className="mt-3 font-semibold text-emerald-950">Đã chuyển yêu cầu đến chủ trọ</h3>
        <p className="mt-1 text-sm leading-6 text-emerald-900">
          Mã yêu cầu: <span className="font-mono">{receiptId}</span>. Yêu cầu chưa giữ chỗ hoặc
          xác lập việc thuê.
        </p>
        <Link
          href="/account/requests"
          className="mt-4 inline-block text-sm font-semibold text-emerald-950 underline underline-offset-4"
        >
          Theo dõi lịch xem và yêu cầu của tôi
        </Link>
      </div>
    );
  }

  const type = register("requestType");
  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-5" noValidate>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-slate-800">Bạn muốn làm gì?</legend>
        {(
          [
            ["VIEWING", "Đặt lịch đi xem", "Gặp chủ trọ và xem phòng trực tiếp."],
            [
              "RENTAL",
              "Trao đổi về việc thuê",
              "Gửi lời nhắn để chủ trọ trao đổi các bước tiếp theo.",
            ],
          ] as const
        ).map(([value, title, description]) => (
          <label
            key={value}
            className="flex cursor-pointer items-start gap-3 border border-slate-300 bg-white p-4 text-sm text-slate-700 focus-within:outline-2 focus-within:outline-[#123b70]"
          >
            <input type="radio" value={value} {...type} className="mt-0.5 accent-[#123b70]" />
            <span>
              <span className="block font-semibold text-slate-900">{title}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">
                {description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <label className="block text-sm font-medium text-slate-700">
        Phòng muốn hỏi
        <select
          {...register("roomId")}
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
        <label className="text-sm font-medium text-slate-700">
          Họ và tên
          <input
            {...register("contactName")}
            required
            autoComplete="name"
            maxLength={200}
            aria-invalid={Boolean(errors.contactName)}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
          {errors.contactName && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactName.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Số điện thoại
          <input
            {...register("contactPhone")}
            required
            type="tel"
            autoComplete="tel"
            maxLength={25}
            aria-invalid={Boolean(errors.contactPhone)}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
          {errors.contactPhone && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactPhone.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Email
          <input
            {...register("contactEmail")}
            required
            type="email"
            autoComplete="email"
            maxLength={255}
            aria-invalid={Boolean(errors.contactEmail)}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
          {errors.contactEmail && (
            <span role="alert" className="mt-1 block text-xs text-rose-700">
              {errors.contactEmail.message}
            </span>
          )}
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Thời gian dự kiến đến xem{" "}
        {errors.preferredAt && <span className="text-rose-700">*</span>}
        <span className="relative mt-2 block">
          <CalendarDays className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500" />
          <input
            {...register("preferredAt")}
            type="datetime-local"
            min={localDateTimeMinimum()}
            className="h-11 w-full border border-slate-300 bg-white pr-3 pl-10 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </span>
        {errors.preferredAt && (
          <span role="alert" className="mt-1 block text-xs text-rose-700">
            {errors.preferredAt.message}
          </span>
        )}
        <span className="mt-1 block text-xs font-normal text-slate-500">
          Bắt buộc khi đặt lịch xem; có thể để trống khi chỉ muốn trao đổi việc thuê.
        </span>
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Lời nhắn (không bắt buộc)
        <Textarea
          {...register("message")}
          rows={4}
          maxLength={3000}
          placeholder="Số người ở, thời gian dự kiến chuyển vào hoặc thông tin bạn muốn hỏi…"
        />
        {errors.message && (
          <span role="alert" className="mt-1 block text-xs text-rose-700">
            {errors.message.message}
          </span>
        )}
      </label>

      {requestError && (
        <p
          role="alert"
          className="border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
        >
          {requestError}
        </p>
      )}
      <div className="flex items-start gap-3 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
        <p>
          Cần đăng nhập để gửi và theo dõi yêu cầu. Nếu bạn chưa đăng nhập, bản nháp sẽ chỉ
          được giữ tạm trong tab trình duyệt này tối đa 30 phút. Không cần gửi CCCD ở bước đặt
          lịch.
        </p>
      </div>
      <Button
        type="submit"
        disabled={isSubmitting || !listing.rooms.length || !isHydrated}
        className="min-h-11"
      >
        <MessageCircle className="mr-2 size-4" />
        {isSubmitting
          ? "Đang gửi…"
          : !isAuthenticated
            ? "Đăng nhập và gửi yêu cầu"
            : "Gửi yêu cầu cho chủ trọ"}
      </Button>
    </form>
  );
}
