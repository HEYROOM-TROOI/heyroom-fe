"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  createPublicPropertyInquiry,
  type InquiryType,
  type PublicProperty,
} from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";

function localDateTimeMinimum(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function ListingInquiryForm({ listing }: { listing: PublicProperty }) {
  const user = useAuthStore((state) => state.user);
  const [requestType, setRequestType] = useState<InquiryType>("VIEWING");
  const [roomId, setRoomId] = useState(listing.rooms[0]?.id ?? "");
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [preferredAt, setPreferredAt] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const nameValue = name ?? user?.fullName ?? "";
  const emailValue = email ?? user?.email ?? "";
  const phoneValue = phone ?? user?.phone ?? "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!roomId) {
      setError("Tin này hiện chưa có phòng công khai còn trống để nhận yêu cầu.");
      return;
    }
    if (requestType === "VIEWING" && !preferredAt) {
      setError("Vui lòng chọn thời gian bạn muốn đến xem phòng.");
      return;
    }
    if (requestType === "VIEWING" && new Date(preferredAt).getTime() <= Date.now()) {
      setError("Thời gian xem phòng cần nằm trong tương lai.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await createPublicPropertyInquiry({
        property_id: listing.id,
        room_id: roomId,
        request_type: requestType,
        contact_name: nameValue.trim(),
        contact_email: emailValue.trim(),
        contact_phone: phoneValue.trim(),
        ...(preferredAt ? { preferred_at: new Date(preferredAt).toISOString() } : {}),
        message: message.trim() || null,
      });
      if (!response.data?.id) throw new Error("Yêu cầu chưa nhận được mã xác nhận.");
      setReceiptId(response.data.id);
    } catch (requestError) {
      const detail = requestError as { message?: string };
      setError(detail.message || "Không gửi được yêu cầu. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receiptId) {
    return (
      <div role="status" className="border border-emerald-200 bg-emerald-50 p-5">
        <CheckCircle2 className="size-6 text-emerald-700" />
        <h3 className="mt-3 font-semibold text-emerald-950">Đã chuyển yêu cầu đến chủ trọ</h3>
        <p className="mt-1 text-sm leading-6 text-emerald-900">
          Mã yêu cầu: <span className="font-mono">{receiptId}</span>. Chủ trọ có thể xác nhận
          hoặc liên hệ bạn theo thông tin đã cung cấp.
        </p>
        <button
          type="button"
          onClick={() => setReceiptId(null)}
          className="mt-4 text-sm font-semibold text-emerald-900 underline underline-offset-4"
        >
          Gửi yêu cầu khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-5">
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
            <input
              type="radio"
              name="requestType"
              value={value}
              checked={requestType === value}
              onChange={() => setRequestType(value)}
              className="mt-0.5 accent-[#123b70]"
            />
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
          value={roomId}
          onChange={(event) => setRoomId(event.target.value)}
          required
          className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
        >
          {listing.rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} · {new Intl.NumberFormat("vi-VN").format(room.monthly_rent)} ₫/tháng
              {room.area_m2 ? ` · ${room.area_m2} m²` : ""}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Họ và tên
          <input
            required
            name="name"
            autoComplete="name"
            value={nameValue}
            onChange={(event) => setName(event.target.value)}
            maxLength={200}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Số điện thoại
          <input
            required
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phoneValue}
            onChange={(event) => setPhone(event.target.value)}
            minLength={8}
            maxLength={25}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Email
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            value={emailValue}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={255}
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        {requestType === "VIEWING"
          ? "Thời gian dự kiến đến xem *"
          : "Thời gian mong muốn (không bắt buộc)"}
        <span className="relative mt-2 block">
          <CalendarDays className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500" />
          <input
            name="preferredAt"
            type="datetime-local"
            min={localDateTimeMinimum()}
            required={requestType === "VIEWING"}
            value={preferredAt}
            onChange={(event) => setPreferredAt(event.target.value)}
            className="h-11 w-full border border-slate-300 bg-white pr-3 pl-10 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </span>
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Lời nhắn (không bắt buộc)
        <Textarea
          rows={4}
          maxLength={3000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Số người ở, thời gian dự kiến chuyển vào hoặc thông tin bạn muốn hỏi…"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
        >
          {error}
        </p>
      )}
      <div className="flex items-start gap-3 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
        <p>
          Thông tin liên hệ này sẽ được gửi riêng cho nhóm quản lý tin đăng để phản hồi yêu cầu
          của bạn. Không cần gửi CCCD ở bước đặt lịch.
        </p>
      </div>
      <Button
        type="submit"
        disabled={submitting || !listing.rooms.length}
        className="min-h-11"
      >
        <MessageCircle className="mr-2 size-4" />
        {submitting
          ? "Đang gửi…"
          : requestType === "VIEWING"
            ? "Gửi yêu cầu đặt lịch"
            : "Gửi yêu cầu liên hệ"}
      </Button>
    </form>
  );
}
