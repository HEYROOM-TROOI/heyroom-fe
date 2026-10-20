"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MessageCircle } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { useMyPropertyInquiries, type InquiryStatus } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";

const PAGE_SIZE = 20;

const statusLabels: Record<InquiryStatus, string> = {
  PENDING: "Đang chờ chủ trọ phản hồi",
  ACCEPTED: "Đã xác nhận trao đổi / lịch xem",
  DECLINED: "Chủ trọ đã từ chối",
  COMPLETED: "Đã hoàn tất trao đổi",
};

function formatDate(value: string | null) {
  if (!value) return "Chưa chọn";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

export default function AccountRequestsPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [page, setPage] = useState(1);
  const inquiriesQuery = useMyPropertyInquiries(
    page,
    PAGE_SIZE,
    isHydrated && isAuthenticated,
  );
  const result = inquiriesQuery.data?.data;
  const pages = Math.max(1, Math.ceil((result?.count ?? 0) / PAGE_SIZE));

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/account/requests")}`);
    }
  }, [isAuthenticated, isHydrated, router]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
        >
          <ArrowLeft className="size-4" /> Về trang chủ
        </Link>
        <div className="mt-6 flex items-end justify-between gap-4 border-b border-[#e8e2d8] pb-6">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
              TÀI KHOẢN CỦA TÔI
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">
              Lịch xem và yêu cầu thuê
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Theo dõi phản hồi của chủ trọ. Khi yêu cầu thuê được tiếp nhận, HeyRoom tạo hồ sơ
              chờ từ tài khoản của bạn; phòng chỉ ghi nhận đang thuê sau khi hoàn tất hợp đồng.
            </p>
          </div>
          <MessageCircle className="hidden size-8 text-[#123b70] sm:block" />
        </div>

        {!isHydrated || (isAuthenticated && inquiriesQuery.isLoading) ? (
          <div className="mt-8 space-y-4" aria-label="Đang tải yêu cầu" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : inquiriesQuery.isError ? (
          <div
            role="alert"
            className="mt-8 border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
          >
            Không tải được danh sách yêu cầu. Vui lòng thử lại.
            <button
              type="button"
              onClick={() => void inquiriesQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-4"
            >
              Thử lại
            </button>
          </div>
        ) : result?.rows.length ? (
          <div className="mt-8 space-y-4">
            {result.rows.map((inquiry) => (
              <article
                key={inquiry.id}
                className="border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#b85e15] uppercase">
                      {inquiry.request_type === "VIEWING"
                        ? "Đặt lịch xem trọ"
                        : "Yêu cầu thuê phòng"}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {inquiry.property_name ?? "Tin đăng HeyRoom"}
                      {inquiry.room_name ? ` · ${inquiry.room_name}` : ""}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${inquiry.status === "PENDING" ? "bg-amber-50 text-amber-800" : inquiry.status === "DECLINED" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}
                  >
                    {inquiry.request_type === "RENTAL" && inquiry.status === "ACCEPTED"
                      ? "Đã tiếp nhận · chờ hoàn tất hồ sơ"
                      : statusLabels[inquiry.status]}
                  </span>
                </div>
                <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">
                      <CalendarDays className="mr-1 inline size-3.5" />{" "}
                      {inquiry.request_type === "RENTAL"
                        ? "Ngày muốn chuyển vào"
                        : "Thời gian mong muốn"}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                      {inquiry.request_type === "RENTAL" && inquiry.move_in_date
                        ? new Intl.DateTimeFormat("vi-VN").format(
                            new Date(`${inquiry.move_in_date}T00:00:00`),
                          )
                        : formatDate(inquiry.preferred_at)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      <Clock3 className="mr-1 inline size-3.5" /> Đã gửi lúc
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                      {formatDate(inquiry.created_at)}
                    </dd>
                  </div>
                </dl>
                {inquiry.request_type === "RENTAL" && (
                  <p className="mt-3 text-sm text-slate-600">
                    Số người dự kiến ở:{" "}
                    <span className="font-semibold text-slate-900">
                      {inquiry.occupant_count ?? "—"}
                    </span>
                  </p>
                )}
                {inquiry.message && (
                  <p className="mt-4 text-sm leading-6 whitespace-pre-line text-slate-600">
                    {inquiry.message}
                  </p>
                )}
                {inquiry.owner_note && (
                  <div className="mt-4 border-l-2 border-[#123b70] bg-[#f5f8fc] px-4 py-3">
                    <p className="text-xs font-semibold text-[#123b70]">Phản hồi từ chủ trọ</p>
                    <p className="mt-1 text-sm leading-6 whitespace-pre-line text-slate-700">
                      {inquiry.owner_note}
                    </p>
                  </div>
                )}
              </article>
            ))}
            <nav
              aria-label="Phân trang yêu cầu"
              className="flex items-center justify-between border-t border-slate-200 pt-5"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                <ArrowLeft className="size-4" /> Trước
              </button>
              <span className="text-sm text-slate-600">
                Trang {page} / {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pages, current + 1))}
                disabled={page >= pages}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold disabled:opacity-50"
              >
                Sau <ArrowRight className="size-4" />
              </button>
            </nav>
          </div>
        ) : (
          <div className="mt-8 border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <MessageCircle className="mx-auto size-7 text-slate-400" />
            <h2 className="mt-4 text-lg font-semibold">Bạn chưa gửi yêu cầu nào</h2>
            <p className="mt-2 text-sm text-slate-600">
              Khi tìm được phòng phù hợp, bạn có thể liên hệ trực tiếp hoặc gửi yêu cầu thuê từ
              trang chi tiết.
            </p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white"
            >
              Tìm phòng trọ
            </Link>
          </div>
        )}
      </section>
      <PublicSiteFooter />
    </main>
  );
}
