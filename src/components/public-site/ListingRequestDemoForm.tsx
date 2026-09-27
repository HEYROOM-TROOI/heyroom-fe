"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2 } from "lucide-react";

export function ListingRequestDemoForm({ listingName }: { listingName: string }) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="border border-[#e8e2d8] bg-[#f8f5ef] p-5 text-sm leading-6 text-slate-700"
      >
        <CheckCircle2 className="mb-3 size-5 text-[#25644d]" />
        <p className="font-semibold text-slate-900">Đã thử xong luồng yêu cầu.</p>
        <p className="mt-1">
          Đây là bản xem trước giao diện cho “{listingName}”. Yêu cầu chưa được lưu hoặc gửi
          đến chủ trọ vì backend chưa có API tiếp nhận.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border border-[#ead4b5] bg-[#fff9ef] p-4 text-sm leading-6 text-[#6e4b23]">
        Bản xem trước: biểu mẫu minh hoạ hai lựa chọn — hẹn thời gian đến xem trực tiếp hoặc
        gửi mong muốn thuê. Chưa gửi dữ liệu đi đâu.
      </div>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-slate-800">Bạn muốn làm gì?</legend>
        <label className="flex cursor-pointer items-start gap-3 border border-slate-300 bg-white p-4 text-sm text-slate-700 focus-within:outline-2 focus-within:outline-[#123b70]">
          <input
            type="radio"
            name="requestType"
            value="viewing"
            defaultChecked
            className="mt-0.5 accent-[#123b70]"
          />
          <span>
            <span className="block font-semibold text-slate-900">Đặt lịch đi xem</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Gặp chủ trọ và xem phòng ngoài đời.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 border border-slate-300 bg-white p-4 text-sm text-slate-700 focus-within:outline-2 focus-within:outline-[#123b70]">
          <input
            type="radio"
            name="requestType"
            value="rent"
            className="mt-0.5 accent-[#123b70]"
          />
          <span>
            <span className="block font-semibold text-slate-900">Gửi yêu cầu thuê</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Chủ trọ trao đổi và xác nhận bước tiếp theo.
            </span>
          </span>
        </label>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Họ và tên
          <input
            required
            name="name"
            autoComplete="name"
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
            className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Thời gian bạn muốn đến xem
        <span className="relative mt-2 block">
          <CalendarDays className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500" />
          <input
            name="preferredTime"
            type="datetime-local"
            className="h-11 w-full border border-slate-300 bg-white pr-3 pl-10 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
          />
        </span>
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Lời nhắn (không bắt buộc)
        <textarea
          name="message"
          rows={3}
          placeholder="Ví dụ: số người ở, thời gian dự kiến chuyển vào…"
          className="mt-2 w-full resize-y border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
        />
      </label>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        Xem trước yêu cầu
      </button>
    </form>
  );
}
