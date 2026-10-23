"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, FileText, MapPin } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { useAuthStore } from "@/lib/stores";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import { getProfile } from "@/api/endpoints/authentication";
import {
  contractFileUrl,
  reviewContract,
  type ContractRecord,
  type ContractStatus,
} from "@/lib/api/contracts";
import { useContracts } from "@/lib/api/contracts";
import { toast } from "@/lib/utils/toast";

const statusLabels: Record<ContractStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_SIGNATURE: "Chờ bạn xác nhận",
  SIGNED: "Đã ghi nhận bản ký",
  ACTIVE: "Đang thuê",
  ENDING_SOON: "Sắp kết thúc",
  ENDED: "Đã hết hạn",
  TERMINATED: "Đã chấm dứt",
  ARCHIVED: "Đã lưu trữ",
  CANCELLED: "Đã bị chấm dứt",
};

const roomStatusLabels: Record<string, string> = {
  VACANT: "Đang trống",
  RESERVED: "Đang giữ chỗ",
  OCCUPIED: "Đang thuê",
  MAINTENANCE: "Đang bảo trì",
};

const propertyTypeLabels: Record<string, string> = {
  HOUSE: "Nhà nguyên căn",
  MINI_APARTMENT: "Tòa nhà nhiều phòng",
  DORM: "Dãy trọ",
  OTHER: "Nơi cho thuê",
};

function formatMoney(value: number | string) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatContractDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function ContractCard({
  contract,
  onReview,
  reviewing,
}: {
  contract: ContractRecord;
  onReview: (decision: "ACKNOWLEDGE" | "DECLINE", version: number) => void;
  reviewing: boolean;
}) {
  return (
    <article
      id={`contract-${contract.id}`}
      className="scroll-mt-6 rounded-2xl border border-[#e8e2d8] bg-white p-5 target:border-[#123b70] target:ring-2 target:ring-[#123b70]/15 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#b85e15]">
            {contract.contract_number}
          </p>
          <h2 className="mt-2 text-lg font-semibold">Hợp đồng thuê</h2>
        </div>
        <span className="rounded-full bg-[#f3eee5] px-3 py-1.5 text-xs font-semibold text-slate-700">
          {statusLabels[contract.status]}
        </span>
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">Tiền thuê tháng</dt>
          <dd className="mt-1 font-semibold">{formatMoney(contract.monthly_rent)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Bắt đầu</dt>
          <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
            <CalendarDays className="size-4 text-slate-400" />
            {formatContractDate(contract.start_date)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Phòng</dt>
          <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
            <MapPin className="size-4 text-slate-400" />
            {contract.room_summary?.name ?? "Thông tin phòng đang được cập nhật"}
          </dd>
        </div>
      </dl>
      {contract.terms_snapshot && (
        <section className="mt-6 rounded-xl border border-[#eee5d5] bg-[#fcfaf5] p-4 sm:p-5">
          <h3 className="font-semibold">
            {contract.status === "PENDING_SIGNATURE"
              ? "Bản điều khoản đang chờ xem xét"
              : "Nội dung hợp đồng đã lưu"}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {contract.status === "PENDING_SIGNATURE"
              ? "Hãy kiểm tra kỹ điều khoản trước khi quyết định. Khi chấp nhận, hợp đồng này có hiệu lực trong HeyRoom và bạn được mở quyền xem thông tin phòng. Nếu từ chối, hợp đồng này sẽ kết thúc; chủ trọ phải tạo hợp đồng mới nếu hai bên muốn tiếp tục."
              : contract.status === "CANCELLED" && contract.tenant_declined
                ? "Bạn đã từ chối hợp đồng này. Phiên bản điều khoản được giữ lại để hai bên có thể xem lại lịch sử và không thể xác nhận lại."
                : contract.status === "TERMINATED"
                  ? "Hợp đồng này đã bị chấm dứt. Nội dung bên dưới là phiên bản điều khoản đã được lưu để bạn xem lại."
                  : "Đây là phiên bản điều khoản đã được lưu trong lịch sử hợp đồng của bạn."}
          </p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p>
              <span className="text-slate-500">Tiền thuê:</span>{" "}
              <strong>
                {formatMoney(
                  String(contract.terms_snapshot.monthly_rent ?? contract.monthly_rent),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Tiền cọc:</span>{" "}
              <strong>
                {formatMoney(
                  String(contract.terms_snapshot.deposit_amount ?? contract.deposit_amount),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Ngày bắt đầu:</span>{" "}
              <strong>
                {formatContractDate(
                  String(contract.terms_snapshot.start_date ?? contract.start_date),
                )}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Ngày thanh toán:</span>{" "}
              <strong>
                Ngày {String(contract.terms_snapshot.payment_day ?? contract.payment_day)} hàng
                tháng
              </strong>
            </p>
            {contract.signature_method === "EXTERNAL_ESIGN" && (
              <p className="sm:col-span-2">
                <span className="text-slate-500">Cách ký:</span>{" "}
                <strong>{contract.signing_provider ?? "Nhà cung cấp bên ngoài"}</strong>.
                HeyRoom chưa kết nối trực tiếp; hãy làm theo hướng dẫn ký mà chủ trọ gửi.
              </p>
            )}
          </div>
          {contract.draft_file_id && (
            <a
              href={contractFileUrl(contract.draft_file_id)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              <FileText className="size-4" />
              {contract.status === "PENDING_SIGNATURE"
                ? "Tải bản điều khoản để kiểm tra / ký"
                : "Tải bản điều khoản đã lưu"}
            </a>
          )}
          {contract.status === "PENDING_SIGNATURE" ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={reviewing}
                onClick={() => onReview("ACKNOWLEDGE", contract.version)}
                className="min-h-10 rounded-full bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2f5b] disabled:opacity-60"
              >
                Chấp nhận điều khoản hợp đồng
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => onReview("DECLINE", contract.version)}
                className="min-h-10 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-60"
              >
                Từ chối bản này
              </button>
            </div>
          ) : null}
        </section>
      )}
      {contract.signed_file_id && (
        <a
          href={contractFileUrl(contract.signed_file_id)}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
        >
          <FileText className="size-4" /> Tải bản hợp đồng đã ghi nhận
        </a>
      )}
      {contract.room_summary ? (
        <section className="mt-5 rounded-xl border border-[#dbe6f5] bg-[#f5f8fc] p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-[#123b70]">
              {contract.status === "ACTIVE" ? "Thông tin phòng đang thuê" : "Thông tin phòng"}
            </h3>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#123b70]">
              {roomStatusLabels[contract.room_summary.status] ?? "Đang cập nhật"}
            </span>
          </div>
          <p className="mt-2 text-base font-semibold text-slate-900">
            {contract.room_summary.name}
          </p>
          <p className="mt-1 text-slate-600">
            {contract.property_summary
              ? `${propertyTypeLabels[contract.property_summary.property_type] ?? "Nơi cho thuê"} · ${contract.property_summary.name}`
              : "Nơi cho thuê đang được cập nhật"}
            {contract.property_summary
              ? ` · ${[
                  contract.property_summary.address_line,
                  contract.property_summary.ward,
                  contract.property_summary.district,
                  contract.property_summary.city,
                ]
                  .filter(Boolean)
                  .join(", ")}`
              : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-slate-700">
            <span>Diện tích: {contract.room_summary.area_m2 ?? "—"} m²</span>
            <span>Tầng: {contract.room_summary.floor ?? "Trệt"}</span>
            <span>Tối đa: {contract.room_summary.capacity} người</span>
            <span>Giá phòng: {formatMoney(contract.room_summary.monthly_rent)}</span>
          </div>
        </section>
      ) : null}
      {contract.termination_reason && (
        <p className="mt-4 text-sm text-slate-600">
          <span className="font-medium">Lý do kết thúc:</span> {contract.termination_reason}
        </p>
      )}
    </article>
  );
}

export default function MyContractsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const setAuth = useAuthStore((state) => state.setAuth);
  const contracts = useContracts({ page: 1, pageSize: 50 }, isHydrated && isAuthenticated);
  const reviewMutation = useMutation({
    mutationFn: ({
      id,
      decision,
      version,
    }: {
      id: string;
      decision: "ACKNOWLEDGE" | "DECLINE";
      version: number;
    }) => reviewContract(id, { decision, version }),
    onSuccess: async (_response, variables) => {
      toast.success(
        variables.decision === "ACKNOWLEDGE"
          ? "Đã chấp nhận hợp đồng. Bạn có thể xem thông tin phòng đang thuê."
          : "Đã từ chối hợp đồng. Hợp đồng này đã kết thúc và được lưu trong lịch sử.",
      );
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
      if (variables.decision === "ACKNOWLEDGE") {
        const profile = await getProfile();
        if (profile.data) setAuth(mapPublicUser(profile.data));
      }
    },
    onError: (error: unknown) =>
      toast.apiError(error, "Không thể cập nhật trạng thái xem xét hợp đồng"),
  });

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/contracts")}`);
  }, [isAuthenticated, isHydrated, router]);

  const rows = contracts.data?.data?.rows ?? [];

  useEffect(() => {
    if (!rows.length || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }, [rows.length]);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> Hồ sơ tài khoản
        </Link>
        <p className="mt-9 text-sm font-semibold tracking-wide text-[#b85e15]">
          HỒ SƠ THUÊ CỦA BẠN
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Hợp đồng của tôi
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Chỉ hợp đồng gắn với hồ sơ người thuê của bạn mới xuất hiện ở đây.
        </p>

        {contracts.isLoading ? (
          <div
            className="mt-8 h-40 animate-pulse rounded-2xl bg-[#eee8de]"
            aria-label="Đang tải hợp đồng"
          />
        ) : contracts.isError ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-[#efd5ce] bg-white p-6 text-sm text-[#9b3f31]"
          >
            Không tải được hợp đồng. Hãy đăng nhập lại hoặc thử lại sau.
          </div>
        ) : rows.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-[#d7cdbd] bg-white p-8 text-center">
            <FileText className="mx-auto size-8 text-[#b85e15]" />
            <h2 className="mt-4 text-lg font-semibold">Chưa có hợp đồng được liên kết</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Bạn vẫn có thể tiếp tục tìm trọ công khai. Khi chủ trọ tạo hồ sơ thuê gắn với tài
              khoản của bạn, hợp đồng sẽ hiển thị tại đây.
            </p>
            <Link
              href="/find-room"
              className="mt-5 inline-flex rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
            >
              Tiếp tục tìm trọ
            </Link>
          </section>
        ) : (
          <div className="mt-8 space-y-4">
            {rows.map((contract) => (
              <ContractCard
                key={contract.id}
                contract={contract}
                reviewing={reviewMutation.isPending}
                onReview={(decision, version) =>
                  reviewMutation.mutate({ id: contract.id, decision, version })
                }
              />
            ))}
          </div>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
