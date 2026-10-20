"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Check,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  X,
  FileSignature,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  usePropertyInquiries,
  useReviewPropertyInquiry,
  type InquiryStatus,
  type PropertyInquiry,
} from "@/lib/api/public-marketplace";
import { toast } from "@/lib/utils/toast";
import { formatErrorForToast, parseApiError } from "@/lib/utils/api-error";
import { usePathname } from "next/navigation";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";

const filters: { value: InquiryStatus | ""; label: string }[] = [
  { value: "PENDING", label: "Chờ xử lý" },
  { value: "ACCEPTED", label: "Đã xác nhận" },
  { value: "DECLINED", label: "Đã từ chối" },
  { value: "COMPLETED", label: "Hoàn tất" },
  { value: "", label: "Tất cả" },
];

const statusLabels: Record<InquiryStatus, string> = {
  PENDING: "Chờ xử lý",
  ACCEPTED: "Đã xác nhận",
  DECLINED: "Đã từ chối",
  COMPLETED: "Hoàn tất",
};

function localDate(value: string | null): string {
  if (!value) return "Chưa chọn thời gian";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Thời gian không hợp lệ"
    : date.toLocaleString("vi-VN");
}

export default function PropertyInquiriesPage() {
  const pathname = usePathname();
  const workspace = workspaceFromPath(pathname);
  const isOwnerWorkspace = workspace === "owner";
  const [status, setStatus] = useState<InquiryStatus | "">(() =>
    isOwnerWorkspace ? "PENDING" : "",
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});
  const [pendingApproval, setPendingApproval] = useState<PropertyInquiry | null>(null);
  const inquiriesQuery = usePropertyInquiries(status || undefined);
  const reviewMutation = useReviewPropertyInquiry();
  const rows = inquiriesQuery.data?.data?.rows ?? [];

  async function review(
    row: PropertyInquiry,
    nextStatus: "ACCEPTED" | "DECLINED" | "COMPLETED",
  ): Promise<boolean> {
    const ownerNote = notes[row.id]?.trim() ?? "";
    setActionErrors((current) => ({ ...current, [row.id]: "" }));
    if (nextStatus === "DECLINED" && !ownerNote) {
      toast.error("Nhập lý do trước khi từ chối yêu cầu.");
      return false;
    }
    try {
      await reviewMutation.mutateAsync({
        id: row.id,
        status: nextStatus,
        version: row.version,
        owner_note: ownerNote || null,
      });
      toast.success(
        nextStatus === "ACCEPTED"
          ? row.request_type === "RENTAL"
            ? "Đã tiếp nhận và tạo hồ sơ người thuê chờ."
            : "Đã xác nhận yêu cầu."
          : nextStatus === "DECLINED"
            ? "Đã từ chối yêu cầu."
            : "Đã đánh dấu hoàn tất.",
      );
      return true;
    } catch (error) {
      const parsedMessage = formatErrorForToast(parseApiError(error));
      const message =
        parsedMessage && parsedMessage !== "Conflict"
          ? parsedMessage
          : "Yêu cầu đã thay đổi hoặc bạn không có quyền xử lý. Tải lại danh sách rồi thử lại.";
      setActionErrors((current) => ({ ...current, [row.id]: message }));
      toast.error(message);
      await inquiriesQuery.refetch();
      return false;
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
            PUBLIC MARKETPLACE
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950">
            {isOwnerWorkspace ? "Hộp thư yêu cầu xem / thuê" : "Lịch sử yêu cầu xem / thuê"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {isOwnerWorkspace
              ? "Xem và phản hồi yêu cầu từ các tin của cơ sở bạn quản lý. Tiếp nhận yêu cầu thuê sẽ tạo hồ sơ người thuê ở trạng thái chờ; chưa giữ phòng hoặc tạo hợp đồng."
              : "Admin theo dõi lịch sử và tình hình xử lý toàn nền tảng. Việc xác nhận lịch hoặc từ chối yêu cầu thuộc chủ trọ của cơ sở."}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void inquiriesQuery.refetch()}
          disabled={inquiriesQuery.isFetching}
        >
          <RefreshCw
            className={`mr-2 size-4 ${inquiriesQuery.isFetching ? "animate-spin" : ""}`}
          />
          Làm mới
        </Button>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
        {filters.map((item) => (
          <button
            key={item.value || "ALL"}
            type="button"
            aria-pressed={status === item.value}
            onClick={() => setStatus(item.value)}
            className={`min-h-10 border px-4 text-sm font-medium transition ${status === item.value ? "border-[#123b70] bg-[#123b70] text-white" : "border-slate-300 bg-white text-slate-700 hover:border-[#123b70]"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {inquiriesQuery.isLoading ? (
        <div aria-busy="true" aria-label="Đang tải yêu cầu" className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-52 animate-pulse border border-slate-200 bg-white" />
          ))}
        </div>
      ) : inquiriesQuery.isError ? (
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
        >
          Không tải được hộp thư. Kiểm tra kết nối và quyền truy cập rồi thử lại.
          <button
            type="button"
            onClick={() => void inquiriesQuery.refetch()}
            className="ml-2 font-semibold underline"
          >
            Thử lại
          </button>
        </div>
      ) : rows.length ? (
        <div className="space-y-4">
          {rows.map((row) => (
            <article
              key={row.id}
              className="border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#b85e15] uppercase">
                    {row.request_type === "VIEWING"
                      ? "Đặt lịch xem phòng"
                      : "Yêu cầu thuê phòng"}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-950">
                    {row.property_name || "Cơ sở"}
                    {row.room_name ? ` · ${row.room_name}` : ""}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Gửi lúc {localDate(row.created_at)}
                  </p>
                </div>
                <Badge
                  variant={
                    row.status === "PENDING"
                      ? "warning"
                      : row.status === "ACCEPTED"
                        ? "success"
                        : row.status === "DECLINED"
                          ? "danger"
                          : "default"
                  }
                >
                  {statusLabels[row.status]}
                </Badge>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <a
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-[#123b70]"
                  href={`tel:${encodeURIComponent(row.contact_phone)}`}
                >
                  <Phone className="size-4 text-slate-400" />
                  {row.contact_phone}
                </a>
                <a
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-[#123b70]"
                  href={`mailto:${encodeURIComponent(row.contact_email)}`}
                >
                  <Mail className="size-4 text-slate-400" />
                  {row.contact_email}
                </a>
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <CalendarClock className="size-4 text-slate-400" />
                  {row.request_type === "RENTAL"
                    ? `Dự kiến vào ${row.move_in_date ? new Intl.DateTimeFormat("vi-VN").format(new Date(`${row.move_in_date}T00:00:00`)) : "chưa chọn"}`
                    : localDate(row.preferred_at)}
                </p>
                {row.request_type === "RENTAL" && (
                  <p className="text-sm text-slate-700">
                    {row.occupant_count ?? "—"} người dự kiến ở
                  </p>
                )}
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin className="size-4 text-slate-400" />
                  {row.contact_name}
                </p>
              </div>
              {row.message && (
                <div className="mt-4 flex gap-2 border-l-2 border-[#d4b184] bg-[#fbfaf7] p-3 text-sm leading-6 text-slate-700">
                  <MessageCircle className="mt-1 size-4 shrink-0 text-[#8a5a22]" />
                  <p className="whitespace-pre-line">{row.message}</p>
                </div>
              )}
              {row.owner_note && (
                <p className="mt-3 text-sm text-slate-600">Ghi chú xử lý: {row.owner_note}</p>
              )}
              {actionErrors[row.id] ? (
                <div
                  role="alert"
                  className="mt-4 border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-900"
                >
                  <p className="font-semibold">Chưa thể xử lý yêu cầu</p>
                  <p className="mt-1">{actionErrors[row.id]}</p>
                </div>
              ) : null}

              {isOwnerWorkspace && row.status === "PENDING" ? (
                <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-end sm:justify-between">
                  <label className="block w-full space-y-1.5 text-sm font-medium text-slate-700 sm:max-w-xl">
                    Ghi chú cho khách
                    {
                      <span className="font-normal text-slate-500">
                        {" "}
                        (bắt buộc nếu từ chối)
                      </span>
                    }
                    <Textarea
                      rows={2}
                      maxLength={2000}
                      value={notes[row.id] ?? ""}
                      onChange={(event) =>
                        setNotes((current) => ({ ...current, [row.id]: event.target.value }))
                      }
                      placeholder="Xác nhận lịch, đề xuất khung giờ khác hoặc nêu lý do từ chối…"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <Button
                      onClick={() =>
                        row.request_type === "RENTAL"
                          ? setPendingApproval(row)
                          : void review(row, "ACCEPTED")
                      }
                      disabled={reviewMutation.isPending}
                    >
                      <Check className="mr-2 size-4" />
                      {row.request_type === "RENTAL" ? "Tiếp nhận hồ sơ" : "Xác nhận"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => void review(row, "DECLINED")}
                      disabled={reviewMutation.isPending}
                    >
                      <X className="mr-2 size-4" />
                      Từ chối
                    </Button>
                  </div>
                </div>
              ) : isOwnerWorkspace && row.status === "ACCEPTED" ? (
                <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                  {row.request_type === "RENTAL" && row.room_id && row.resident_id && (
                    <Button asChild>
                      <Link
                        href={`/contracts?property_id=${encodeURIComponent(row.property_id)}&room_id=${encodeURIComponent(row.room_id)}&resident_id=${encodeURIComponent(row.resident_id)}${row.move_in_date ? `&start_date=${encodeURIComponent(row.move_in_date)}` : ""}`}
                      >
                        <FileSignature className="mr-2 size-4" />
                        Soạn hợp đồng
                      </Link>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => void review(row, "COMPLETED")}
                    disabled={reviewMutation.isPending}
                  >
                    <Clock3 className="mr-2 size-4" />
                    Đánh dấu đã xử lý
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <MessageCircle className="mx-auto size-7 text-slate-400" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Không có yêu cầu{" "}
            {status ? `“${filters.find((item) => item.value === status)?.label}”` : "nào"}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
            Khi khách gửi form từ một tin đã xuất bản, yêu cầu sẽ xuất hiện ở đây. Email báo
            tin được gửi nếu SMTP đã cấu hình.
          </p>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingApproval)}
        onOpenChange={(open) => {
          if (!open) setPendingApproval(null);
        }}
        title="Tiếp nhận yêu cầu thuê?"
        description="HeyRoom sẽ liên kết tài khoản người gửi với một hồ sơ người thuê chờ tại nơi này. Phòng vẫn trống cho đến khi hợp đồng được ký và kích hoạt."
        confirmLabel="Tiếp nhận"
        isLoading={reviewMutation.isPending}
        onConfirm={() => {
          if (!pendingApproval) return;
          void review(pendingApproval, "ACCEPTED").then((succeeded) => {
            if (succeeded) setPendingApproval(null);
          });
        }}
      />
    </div>
  );
}
