"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, FileSignature, Plus, RefreshCw, Upload } from "lucide-react";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetRooms } from "@/api/endpoints/room";
import { useGetOwnerDirectory } from "@/api/endpoints/owner-directory";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import { useResidents } from "@/lib/api/resident-domain";
import {
  activateContract,
  cancelContract,
  contractFileUrl,
  createContractDraft,
  endExpiredContract,
  recordContractExecution,
  removeContractDraft,
  renewContract,
  submitContract,
  terminateContract,
  updateContractDraft,
  useContracts,
  type ContractRecord,
  type ContractSignatureMethod,
  type ContractStatus,
} from "@/lib/api/contracts";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";

const statusLabels: Record<ContractStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_SIGNATURE: "Chờ người thuê xác nhận",
  SIGNED: "Đã ghi nhận bản ký",
  ACTIVE: "Đang hiệu lực",
  ENDING_SOON: "Sắp kết thúc",
  ENDED: "Đã hết hạn",
  TERMINATED: "Đã chấm dứt",
  ARCHIVED: "Đã lưu trữ",
  CANCELLED: "Đã hủy",
};

const contractFilters: { value: ContractStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "PENDING_SIGNATURE", label: "Chờ xác nhận" },
  { value: "SIGNED", label: "Đã ghi nhận bản ký" },
  { value: "ACTIVE", label: "Đang hiệu lực" },
  { value: "ENDING_SOON", label: "Sắp kết thúc" },
  { value: "ENDED", label: "Đã hết hạn" },
  { value: "TERMINATED", label: "Đã chấm dứt" },
  { value: "CANCELLED", label: "Đã hủy" },
  { value: "ARCHIVED", label: "Đã lưu trữ" },
];

const roomStatusLabels: Record<string, string> = {
  VACANT: "Trống",
  RESERVED: "Đã giữ",
  OCCUPIED: "Đang thuê",
  MAINTENANCE: "Bảo trì",
};

const MAX_CONTRACT_PDF_BYTES = 10 * 1024 * 1024;
const CONTRACT_PDF_ACTIONS_ENABLED = false;

async function validateContractPdf(file: File) {
  if (file.size > MAX_CONTRACT_PDF_BYTES) {
    throw new Error("PDF hợp đồng không được vượt quá 10 MB.");
  }
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Chỉ chấp nhận tệp PDF cho hợp đồng.");
  }
  const signature = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (signature !== "%PDF-") {
    throw new Error("Tệp đã chọn không phải PDF hợp lệ.");
  }
}

function fileSize(value: number) {
  return `${(value / 1024 / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} MB`;
}

function isoDateToDisplay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

function displayDateToIso(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }
  return `${year}-${month}-${day}`;
}

function normalizeDateInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

function VietnameseDateField({
  label,
  value,
  onChange,
  required = false,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  min?: string;
}) {
  const [text, setText] = useState(() => isoDateToDisplay(value));
  const [error, setError] = useState("");

  function update(nextValue: string) {
    const normalized = normalizeDateInput(nextValue);
    setText(normalized);
    if (!normalized) {
      onChange("");
      setError("");
      return;
    }
    const iso = displayDateToIso(normalized);
    if (!iso) {
      onChange("");
      setError(normalized.length === 10 ? "Ngày không hợp lệ." : "");
      return;
    }
    if (min && iso < min) {
      onChange("");
      setError(`Ngày phải từ ${isoDateToDisplay(min)} trở đi.`);
      return;
    }
    setError("");
    onChange(iso);
  }

  return (
    <label className="text-sm font-medium">
      {label} {required ? <span className="text-rose-600">*</span> : null}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => update(event.target.value)}
        placeholder="dd/mm/yyyy"
        aria-invalid={Boolean(error)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3"
      />
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-normal text-rose-700">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function compareRooms(
  left: { floor?: number | null; name: string; code: string },
  right: { floor?: number | null; name: string; code: string },
) {
  const floorDifference = (left.floor ?? 0) - (right.floor ?? 0);
  if (floorDifference) return floorDifference;
  return `${left.name} ${left.code}`.localeCompare(`${right.name} ${right.code}`, "vi", {
    numeric: true,
    sensitivity: "base",
  });
}

function money(value: number | string) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ContractActionCard({
  contract,
  canManage,
  canDownload,
  highlighted = false,
  roomLabel,
  residentLabel,
}: {
  contract: ContractRecord;
  canManage: boolean;
  canDownload: boolean;
  highlighted?: boolean;
  roomLabel?: string;
  residentLabel?: string;
}) {
  const queryClient = useQueryClient();
  const upload = useUploadMultipleFiles({
    mutation: {
      onError: (error: unknown) =>
        toast.apiError(
          error,
          "Không tải được PDF hợp đồng. Kiểm tra định dạng và dung lượng.",
        ),
    },
  });
  const [draftFile, setDraftFile] = useState<File | null>(null);
  const [executedFile, setExecutedFile] = useState<File | null>(null);
  const [draftFileId, setDraftFileId] = useState<string | null>(null);
  const [executedFileId, setExecutedFileId] = useState<string | null>(null);
  const [signatureMethod, setSignatureMethod] =
    useState<ContractSignatureMethod>("IN_APP_ACCEPTANCE");
  const [provider, setProvider] = useState("");
  const [providerReference, setProviderReference] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [externalHandoffCancelled, setExternalHandoffCancelled] = useState(false);
  const [terminationReason, setTerminationReason] = useState("");
  const [renewalStart, setRenewalStart] = useState("");
  const [renewalEnd, setRenewalEnd] = useState("");
  const [renewalRent, setRenewalRent] = useState<number>();
  const [showRenewal, setShowRenewal] = useState(false);
  const [showDraftEdit, setShowDraftEdit] = useState(false);
  const [draftStart, setDraftStart] = useState(contract.start_date);
  const [draftEnd, setDraftEnd] = useState(contract.end_date ?? "");
  const [draftRent, setDraftRent] = useState<number>(Number(contract.monthly_rent));
  const [draftDeposit, setDraftDeposit] = useState<number>(Number(contract.deposit_amount));
  const [draftPaymentDay, setDraftPaymentDay] = useState(String(contract.payment_day));
  const today = localDateString();

  const refresh = async () =>
    queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
  const submitMutation = useMutation({
    mutationFn: (data: {
      draft_file_id?: string;
      signature_method: ContractSignatureMethod;
      signing_provider?: string;
    }) => submitContract(contract.id, { version: contract.version, ...data }),
    onSuccess: async () => {
      toast.success("Đã gửi hợp đồng cho người thuê xác nhận");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không gửi được bản hợp đồng"),
  });
  const removeDraftMutation = useMutation({
    mutationFn: () => removeContractDraft(contract.id, contract.version),
    onSuccess: async () => {
      toast.success("Đã loại bỏ bản hợp đồng nháp");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể loại bỏ bản hợp đồng nháp"),
  });
  const updateDraftMutation = useMutation({
    mutationFn: () =>
      updateContractDraft(contract.id, {
        version: contract.version,
        start_date: draftStart,
        end_date: draftEnd || null,
        monthly_rent: draftRent,
        deposit_amount: draftDeposit,
        payment_day: Number(draftPaymentDay),
      }),
    onSuccess: async () => {
      toast.success("Đã cập nhật bản hợp đồng nháp");
      setShowDraftEdit(false);
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể cập nhật bản hợp đồng nháp"),
  });
  const executionMutation = useMutation({
    mutationFn: (data: { signed_file_id: string; signing_reference?: string }) =>
      recordContractExecution(contract.id, { version: contract.version, ...data }),
    onSuccess: async () => {
      toast.success("Đã ghi nhận file hợp đồng hoàn tất ký");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không ghi nhận được bản đã ký"),
  });
  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelContract(contract.id, {
        version: contract.version,
        reason: cancelReason,
        ...(contract.signature_method === "EXTERNAL_ESIGN"
          ? { external_handoff_cancelled: externalHandoffCancelled }
          : {}),
      }),
    onSuccess: async () => {
      toast.success("Đã hủy quy trình hợp đồng");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể hủy hợp đồng"),
  });
  const activateMutation = useMutation({
    mutationFn: () => activateContract(contract.id, contract.version),
    onSuccess: async () => {
      toast.success("Hợp đồng đã có hiệu lực");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể kích hoạt hợp đồng"),
  });
  const terminateMutation = useMutation({
    mutationFn: () =>
      terminateContract(contract.id, { version: contract.version, reason: terminationReason }),
    onSuccess: async () => {
      toast.success("Đã chấm dứt hợp đồng");
      setTerminationReason("");
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể chấm dứt hợp đồng"),
  });
  const endMutation = useMutation({
    mutationFn: () => endExpiredContract(contract.id, contract.version),
    onSuccess: async () => {
      toast.success("Đã cập nhật hợp đồng hết hạn");
      await refresh();
    },
    onError: (error: unknown) =>
      toast.apiError(error, "Không thể cập nhật trạng thái hết hạn"),
  });
  const renewMutation = useMutation({
    mutationFn: () =>
      renewContract(contract.id, {
        version: contract.version,
        start_date: renewalStart,
        ...(renewalEnd ? { end_date: renewalEnd } : {}),
        ...(renewalRent !== undefined ? { monthly_rent: renewalRent } : {}),
      }),
    onSuccess: async () => {
      toast.success("Đã tạo bản nháp gia hạn");
      setShowRenewal(false);
      await refresh();
    },
    onError: (error: unknown) => toast.apiError(error, "Không tạo được bản gia hạn"),
  });

  async function uploadPdf(file: File, title: string) {
    await validateContractPdf(file);
    const response = await upload.mutateAsync({
      data: { files: [file], title, is_library: false },
    });
    const id = response.data?.[0]?.id;
    if (!id) throw new Error("Không nhận được mã tệp sau khi tải lên");
    return id;
  }

  async function handleSubmitForSignature() {
    try {
      if (!CONTRACT_PDF_ACTIONS_ENABLED) {
        await submitMutation.mutateAsync({ signature_method: "IN_APP_ACCEPTANCE" });
        return;
      }
      if (!draftFileId && !draftFile) throw new Error("Chọn bản PDF dự thảo trước khi gửi.");
      const fileId =
        draftFileId ??
        (await uploadPdf(draftFile!, `Dự thảo hợp đồng ${contract.contract_number}`));
      setDraftFileId(fileId);
      await submitMutation.mutateAsync({
        draft_file_id: fileId,
        signature_method: signatureMethod,
        ...(signatureMethod === "EXTERNAL_ESIGN" ? { signing_provider: provider } : {}),
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("Chọn bản PDF"))
        toast.error(error.message);
      else if (error instanceof Error && !("response" in error)) toast.error(error.message);
    }
  }

  async function handleRecordExecution() {
    try {
      if (!executedFileId && !executedFile)
        throw new Error("Chọn file PDF có đầy đủ chữ ký trước.");
      if (contract.signature_method === "EXTERNAL_ESIGN" && !providerReference.trim())
        throw new Error("Nhập mã giao dịch của nhà cung cấp e-sign.");
      const fileId =
        executedFileId ??
        (await uploadPdf(executedFile!, `Hợp đồng đã ký ${contract.contract_number}`));
      setExecutedFileId(fileId);
      await executionMutation.mutateAsync({
        signed_file_id: fileId,
        ...(providerReference.trim() ? { signing_reference: providerReference.trim() } : {}),
      });
    } catch (error) {
      if (error instanceof Error && !("response" in error)) toast.error(error.message);
    }
  }

  const busy =
    upload.isPending ||
    submitMutation.isPending ||
    executionMutation.isPending ||
    cancelMutation.isPending ||
    removeDraftMutation.isPending ||
    updateDraftMutation.isPending ||
    activateMutation.isPending ||
    terminateMutation.isPending ||
    endMutation.isPending ||
    renewMutation.isPending;

  return (
    <article
      id={`contract-${contract.id}`}
      className={`scroll-mt-6 rounded-2xl border bg-white p-5 shadow-sm transition sm:p-6 ${highlighted ? "border-[#123b70] ring-2 ring-[#123b70]/15" : "border-slate-200"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {contract.contract_number}
          </p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">
            {statusLabels[contract.status]}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Phòng:{" "}
            <span className="font-medium text-slate-800">
              {roomLabel ?? contract.room_id.slice(0, 8)}
            </span>{" "}
            · Người thuê:{" "}
            <span className="font-medium text-slate-800">
              {residentLabel ?? contract.resident_id.slice(0, 8)}
            </span>
          </p>
        </div>
        <span className="rounded-full bg-[#edf3fb] px-3 py-1.5 text-xs font-semibold text-[#123b70]">
          Phiên bản {contract.version}
        </span>
      </div>
      <div className="mt-5 grid gap-3 border-y border-slate-100 py-4 text-sm sm:grid-cols-3">
        <p>
          <span className="text-slate-500">Tiền thuê</span>
          <br />
          <strong>{money(contract.monthly_rent)}</strong>
        </p>
        <p>
          <span className="text-slate-500">Ngày bắt đầu</span>
          <br />
          <strong>{isoDateToDisplay(contract.start_date) || contract.start_date}</strong>
        </p>
        <p>
          <span className="text-slate-500">Thời hạn đến</span>
          <br />
          <strong>
            {contract.end_date
              ? isoDateToDisplay(contract.end_date) || contract.end_date
              : "Không xác định"}
          </strong>
        </p>
      </div>
      {canDownload && contract.draft_file_id ? (
        <a
          className="mt-4 inline-flex text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          href={contractFileUrl(contract.draft_file_id)}
          target="_blank"
          rel="noreferrer"
        >
          Xem PDF hợp đồng đã gửi
        </a>
      ) : null}

      {canManage && contract.status === "CANCELLED" && contract.tenant_declined ? (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <p className="font-semibold">Người thuê đã từ chối hợp đồng này</p>
          <p className="mt-1 leading-6">
            Hợp đồng đã kết thúc và chỉ được giữ lại trong lịch sử. Nếu hai bên muốn tiếp tục,
            hãy tạo một hợp đồng mới.
          </p>
          {contract.tenant_decline_comment ? (
            <p className="mt-2">
              <span className="font-medium">Phản hồi:</span> {contract.tenant_decline_comment}
            </p>
          ) : null}
        </div>
      ) : null}

      {canManage && contract.status === "DRAFT" && (
        <div className="mt-5 rounded-xl border border-[#eee5d5] bg-[#fcfaf5] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eee5d5] pb-4">
            <div>
              <h3 className="font-semibold">Bản hợp đồng nháp</h3>
              <p className="mt-1 text-sm text-slate-600">
                Có thể chỉnh sửa hoặc loại bỏ trước khi gửi cho người thuê.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setShowDraftEdit((value) => !value)}
              className="rounded-full"
            >
              {showDraftEdit ? "Đóng chỉnh sửa" : "Chỉnh sửa bản nháp"}
            </Button>
          </div>
          {showDraftEdit ? (
            <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
              <VietnameseDateField
                label="Ngày bắt đầu"
                value={draftStart}
                onChange={setDraftStart}
                required
              />
              <VietnameseDateField
                label="Ngày kết thúc"
                value={draftEnd}
                onChange={setDraftEnd}
                min={draftStart || undefined}
              />
              <FormattedNumberInput
                label="Tiền thuê mỗi tháng"
                value={draftRent}
                onValueChange={(value) => setDraftRent(value ?? 0)}
                min={1}
                step={100_000}
                suffix="₫"
                required
              />
              <FormattedNumberInput
                label="Tiền cọc"
                value={draftDeposit}
                onValueChange={(value) => setDraftDeposit(value ?? 0)}
                min={0}
                step={100_000}
                suffix="₫"
                required
              />
              <label className="text-sm font-medium sm:col-span-2">
                Ngày thanh toán hàng tháng
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={draftPaymentDay}
                  onChange={(event) => setDraftPaymentDay(event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3"
                />
              </label>
              <Button
                type="button"
                disabled={
                  busy ||
                  !draftStart ||
                  draftRent <= 0 ||
                  Number(draftPaymentDay) < 1 ||
                  Number(draftPaymentDay) > 31
                }
                onClick={() => updateDraftMutation.mutate()}
                className="rounded-full sm:col-span-2"
              >
                {updateDraftMutation.isPending ? "Đang lưu…" : "Lưu thay đổi"}
              </Button>
            </div>
          ) : null}
          <h3 className="font-semibold">Gửi bản dự thảo để xem xét và ký</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Hệ thống sẽ khóa phiên bản điều khoản hiện tại và gửi cho người thuê xác nhận.
          </p>
          {!CONTRACT_PDF_ACTIONS_ENABLED ? (
            <p
              role="status"
              className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
            >
              PDF đang tạm ngưng. Hợp đồng sẽ được gửi và xác nhận trực tiếp trong HeyRoom.
            </p>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              PDF dự thảo
              <input
                type="file"
                disabled={!CONTRACT_PDF_ACTIONS_ENABLED || busy}
                accept="application/pdf,.pdf"
                onChange={(event) => {
                  setDraftFile(event.target.files?.[0] ?? null);
                  setDraftFileId(null);
                }}
                className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#123b70]"
              />
              {draftFile ? (
                <span className="mt-2 block text-xs font-normal text-emerald-700">
                  Đã chọn {draftFile.name} · {fileSize(draftFile.size)}
                </span>
              ) : null}
            </label>
            <label className="block text-sm font-medium">
              Phương thức hoàn tất
              <select
                disabled={!CONTRACT_PDF_ACTIONS_ENABLED || busy}
                value={signatureMethod}
                onChange={(event) =>
                  setSignatureMethod(event.target.value as ContractSignatureMethod)
                }
                className="mt-2 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="IN_APP_ACCEPTANCE">Xác nhận trực tiếp trên HeyRoom</option>
                <option value="PAPER_SCAN">Ký trực tiếp / lưu bản scan</option>
                <option value="EXTERNAL_ESIGN">Nhà cung cấp e-sign bên ngoài</option>
              </select>
            </label>
          </div>
          {signatureMethod === "EXTERNAL_ESIGN" && (
            <label className="mt-3 block text-sm font-medium">
              Tên nhà cung cấp e-sign
              <input
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                maxLength={80}
                placeholder="Nhập nhà cung cấp đã được HeyRoom cấu hình"
                className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </label>
          )}
          {signatureMethod === "EXTERNAL_ESIGN" && (
            <p className="mt-2 text-xs leading-5 text-amber-800">
              HeyRoom hiện ghi nhận handoff và file đã ký; kết nối API, webhook và xác minh chữ
              ký provider chưa được cấu hình.
            </p>
          )}
          <Button
            type="button"
            disabled={busy || (CONTRACT_PDF_ACTIONS_ENABLED && !draftFile && !draftFileId)}
            onClick={() => void handleSubmitForSignature()}
            className="mt-4 rounded-full"
            leftIcon={<FileSignature className="size-4" />}
          >
            {submitMutation.isPending ? "Đang gửi…" : "Gửi hợp đồng cho người thuê"}
          </Button>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-600">
              Bản nháp chưa gửi có thể loại bỏ. Thao tác này không ảnh hưởng yêu cầu thuê ban
              đầu.
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => removeDraftMutation.mutate()}
              className="mt-3 rounded-full"
            >
              Loại bỏ bản nháp
            </Button>
          </div>
        </div>
      )}

      {canManage && contract.status === "PENDING_SIGNATURE" && (
        <div className="mt-5 rounded-xl border border-[#dbe6f5] bg-[#f5f8fc] p-4">
          <h3 className="font-semibold">
            {contract.signature_method === "IN_APP_ACCEPTANCE"
              ? "Đang chờ người thuê xác nhận"
              : "Ghi nhận bản đã ký hoàn tất"}
          </h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {contract.signature_method === "IN_APP_ACCEPTANCE"
              ? "Người thuê đang xem phiên bản điều khoản đã khóa. Nếu họ từ chối, hợp đồng này sẽ kết thúc và được giữ lại trong lịch sử."
              : contract.tenant_accepted
                ? "Người thuê đã chấp nhận điều khoản. Khi hai bên ký xong, tải PDF cuối cùng để đóng bước ký."
                : "Đang chờ người thuê đọc và chấp nhận điều khoản. Chỉ sau đó mới có thể ghi nhận bản đã ký."}
          </p>
          {contract.signature_method !== "IN_APP_ACCEPTANCE" &&
          !CONTRACT_PDF_ACTIONS_ENABLED ? (
            <p
              role="status"
              className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
            >
              Ghi nhận PDF đã ký đang tạm ngưng. Hợp đồng hiện tại được giữ nguyên trạng thái.
            </p>
          ) : null}
          {contract.signature_method !== "IN_APP_ACCEPTANCE" ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                PDF hoàn tất ký
                <input
                  type="file"
                  disabled={!CONTRACT_PDF_ACTIONS_ENABLED || busy || !contract.tenant_accepted}
                  accept="application/pdf,.pdf"
                  onChange={(event) => {
                    setExecutedFile(event.target.files?.[0] ?? null);
                    setExecutedFileId(null);
                  }}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#123b70]"
                />
                {executedFile ? (
                  <span className="mt-2 block text-xs font-normal text-emerald-700">
                    Đã chọn {executedFile.name} · {fileSize(executedFile.size)}
                  </span>
                ) : null}
              </label>
              {contract.signature_method === "EXTERNAL_ESIGN" && (
                <label className="block text-sm font-medium">
                  Mã giao dịch provider
                  <input
                    value={providerReference}
                    onChange={(event) => setProviderReference(event.target.value)}
                    maxLength={255}
                    className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </label>
              )}
            </div>
          ) : null}
          {contract.signature_method !== "IN_APP_ACCEPTANCE" ? (
            <Button
              type="button"
              disabled={
                !CONTRACT_PDF_ACTIONS_ENABLED ||
                busy ||
                !contract.tenant_accepted ||
                (!executedFile && !executedFileId)
              }
              onClick={() => void handleRecordExecution()}
              className="mt-4 rounded-full"
              leftIcon={<Upload className="size-4" />}
            >
              {upload.isPending ? "Đang tải PDF…" : "Ghi nhận file đã ký"}
            </Button>
          ) : null}
          <div className="mt-4 border-t border-slate-200 pt-4">
            <label className="block text-sm font-medium">
              Lý do hủy quy trình
              <input
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                minLength={5}
                maxLength={2000}
                className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
              />
            </label>
            {contract.signature_method === "EXTERNAL_ESIGN" && (
              <label className="mt-3 flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={externalHandoffCancelled}
                  onChange={(event) => setExternalHandoffCancelled(event.target.checked)}
                  className="mt-1"
                />
                Tôi đã hủy envelope tại nhà cung cấp e-sign bên ngoài.
              </label>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={
                busy ||
                cancelReason.trim().length < 5 ||
                (contract.signature_method === "EXTERNAL_ESIGN" && !externalHandoffCancelled)
              }
              onClick={() => cancelMutation.mutate()}
              className="mt-3 rounded-full"
            >
              Hủy quy trình ký
            </Button>
          </div>
        </div>
      )}

      {contract.status === "SIGNED" && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {canManage &&
            (contract.start_date <= today ? (
              <Button
                type="button"
                disabled={busy}
                onClick={() => activateMutation.mutate()}
                className="rounded-full"
              >
                Kích hoạt hợp đồng
              </Button>
            ) : (
              <p className="text-sm text-slate-600">
                Hợp đồng được kích hoạt từ ngày{" "}
                {isoDateToDisplay(contract.start_date) || contract.start_date}.
              </p>
            ))}
          {canDownload && contract.signed_file_id && (
            <a
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
              href={contractFileUrl(contract.signed_file_id)}
              target="_blank"
              rel="noreferrer"
            >
              Tải PDF đã ký
            </a>
          )}
        </div>
      )}

      {canManage && (contract.status === "ACTIVE" || contract.status === "ENDING_SOON") && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setShowRenewal((visible) => !visible)}
              className="rounded-full"
              leftIcon={<RefreshCw className="size-4" />}
            >
              Tạo bản gia hạn
            </Button>
            {contract.end_date && contract.end_date < today && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => endMutation.mutate()}
                className="rounded-full"
              >
                Đánh dấu hết hạn
              </Button>
            )}
          </div>
          {showRenewal && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <VietnameseDateField
                label="Ngày bắt đầu"
                value={renewalStart}
                onChange={setRenewalStart}
                required
              />
              <VietnameseDateField
                label="Ngày kết thúc"
                value={renewalEnd}
                onChange={setRenewalEnd}
                min={renewalStart || undefined}
              />
              <FormattedNumberInput
                label="Tiền thuê mới (tùy chọn)"
                value={renewalRent}
                onValueChange={setRenewalRent}
                min={1}
                step={100_000}
                suffix="₫"
              />
              <Button
                type="button"
                disabled={busy || !renewalStart}
                onClick={() => renewMutation.mutate()}
                className="rounded-full sm:col-span-3"
              >
                Tạo bản nháp gia hạn
              </Button>
            </div>
          )}
          <label className="block text-sm font-medium">
            Lý do chấm dứt trước hạn
            <textarea
              value={terminationReason}
              onChange={(event) => setTerminationReason(event.target.value)}
              minLength={5}
              maxLength={2000}
              rows={2}
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Ghi rõ lý do và nội dung đã thống nhất với người thuê"
            />
          </label>
          <Button
            type="button"
            variant="outline"
            disabled={busy || terminationReason.trim().length < 5}
            onClick={() => terminateMutation.mutate()}
            className="rounded-full border-[#d7a9a0] text-[#9b3f31] hover:bg-[#fbefec]"
          >
            Chấm dứt hợp đồng
          </Button>
        </div>
      )}
    </article>
  );
}

export default function ContractsPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.includes("admin");
  const canManage = roles.includes("admin") || roles.includes("owner");
  const canDownload = canManage || roles.includes("tenant");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ContractStatus | "">("");
  const [propertyId, setPropertyId] = useState(() => searchParams.get("property_id") ?? "");
  const [roomId, setRoomId] = useState(() => searchParams.get("room_id") ?? "");
  const [residentId, setResidentId] = useState(() => searchParams.get("resident_id") ?? "");
  const [startDate, setStartDate] = useState(
    () => searchParams.get("start_date") ?? localDateString(),
  );
  const [endDate, setEndDate] = useState("");
  const [monthlyRent, setMonthlyRent] = useState<number>();
  const [depositAmount, setDepositAmount] = useState<number | undefined>(0);
  const [paymentDay, setPaymentDay] = useState("5");
  const [createdContractId, setCreatedContractId] = useState<string | null>(null);
  const isInquiryHandoff = Boolean(
    searchParams.get("property_id") &&
    searchParams.get("room_id") &&
    searchParams.get("resident_id"),
  );

  const properties = useGetProperties(
    { page: 1, pageSize: 100, status: "ACTIVE" },
    { query: { enabled: canManage } },
  );
  const propertyDirectory = useGetProperties(
    { page: 1, pageSize: 100 },
    { query: { enabled: canManage, staleTime: 60_000 } },
  );
  const ownerDirectory = useGetOwnerDirectory(
    { page: 1, pageSize: 100 },
    { query: { enabled: isAdmin, staleTime: 60_000 } },
  );
  const rooms = useGetRooms(
    { page: 1, pageSize: 100, property_id: propertyId || undefined },
    { query: { enabled: canManage } },
  );
  const residents = useResidents({
    page: 1,
    pageSize: 100,
    property_id: propertyId || undefined,
  });
  const contracts = useContracts({
    page,
    pageSize: 20,
    ...(propertyId ? { property_id: propertyId } : {}),
    ...(status ? { status } : {}),
  });
  const selectedRoom = (rooms.data?.data?.rows ?? []).find((room) => room.id === roomId);
  const resolvedMonthlyRent =
    monthlyRent ?? (selectedRoom ? Number(selectedRoom.monthly_rent) : undefined);
  const createMutation = useMutation({
    mutationFn: () =>
      createContractDraft({
        property_id: propertyId,
        room_id: roomId,
        resident_id: residentId,
        start_date: startDate,
        end_date: endDate || null,
        monthly_rent: resolvedMonthlyRent ?? 0,
        deposit_amount: depositAmount ?? 0,
        payment_day: Number(paymentDay),
      }),
    onSuccess: async (response) => {
      const contractId = response.data?.id ?? null;
      setCreatedContractId(contractId);
      toast.success(
        "Đã tạo và gán bản hợp đồng nháp. Tiếp tục tải PDF tại hợp đồng bên dưới.",
      );
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
    },
    onError: (error: unknown) => toast.apiError(error, "Không thể tạo bản hợp đồng nháp"),
  });

  const propertyOptions = useMemo(
    () => properties.data?.data?.rows ?? [],
    [properties.data?.data?.rows],
  );
  const roomOptions = useMemo(
    () => [...(rooms.data?.data?.rows ?? [])].sort(compareRooms),
    [rooms.data?.data?.rows],
  );
  const residentOptions = useMemo(
    () => residents.data?.data?.rows ?? [],
    [residents.data?.data?.rows],
  );
  const roomLabels = useMemo(
    () => new Map(roomOptions.map((room) => [room.id, `${room.name} · ${room.code}`])),
    [roomOptions],
  );
  const residentLabels = useMemo(
    () => new Map(residentOptions.map((resident) => [resident.id, resident.full_name])),
    [residentOptions],
  );

  const canCreate = Boolean(
    propertyId &&
    roomId &&
    residentId &&
    (resolvedMonthlyRent ?? 0) > 0 &&
    startDate &&
    (!endDate || endDate >= startDate),
  );
  const rows = useMemo(() => contracts.data?.data?.rows ?? [], [contracts.data?.data?.rows]);
  const total = contracts.data?.data?.count ?? 0;
  const pageSize = contracts.data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    if (!createdContractId || !rows.some((contract) => contract.id === createdContractId))
      return;
    requestAnimationFrame(() =>
      document
        .getElementById(`contract-${createdContractId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }, [createdContractId, rows]);
  const propertyLabel = useMemo(
    () => new Map(propertyOptions.map((property) => [property.id, property.name])),
    [propertyOptions],
  );
  const propertyDirectoryById = useMemo(
    () =>
      new Map(
        (propertyDirectory.data?.data?.rows ?? []).map((property) => [property.id, property]),
      ),
    [propertyDirectory.data?.data?.rows],
  );
  const ownerLabels = useMemo(
    () =>
      new Map(
        (ownerDirectory.data?.data?.rows ?? []).map((owner) => [
          owner.user_id,
          {
            name:
              [owner.first_name, owner.last_name].filter(Boolean).join(" ") ||
              owner.username ||
              "Chủ trọ chưa cập nhật tên",
            email: owner.email,
          },
        ]),
      ),
    [ownerDirectory.data?.data?.rows],
  );
  const ownerGroups = useMemo(() => {
    const grouped = new Map<
      string,
      {
        ownerName: string;
        ownerEmail?: string;
        properties: Map<string, { name: string; contracts: ContractRecord[] }>;
      }
    >();

    for (const contract of rows) {
      const property = propertyDirectoryById.get(contract.property_id);
      const ownerId = isAdmin ? (property?.owner_id ?? "unknown-owner") : "current-owner";
      const owner = ownerLabels.get(ownerId);
      const ownerGroup = grouped.get(ownerId) ?? {
        ownerName: isAdmin
          ? (owner?.name ?? "Chủ trọ chưa xác định")
          : "Danh sách của chủ trọ",
        ...(owner?.email ? { ownerEmail: owner.email } : {}),
        properties: new Map(),
      };
      const propertyGroup = ownerGroup.properties.get(contract.property_id) ?? {
        name:
          property?.name ??
          propertyLabel.get(contract.property_id) ??
          `Cơ sở ${contract.property_id.slice(0, 8)}`,
        contracts: [],
      };
      propertyGroup.contracts.push(contract);
      ownerGroup.properties.set(contract.property_id, propertyGroup);
      grouped.set(ownerId, ownerGroup);
    }

    return [...grouped.entries()].sort((left, right) =>
      left[1].ownerName.localeCompare(right[1].ownerName, "vi"),
    );
  }, [isAdmin, ownerLabels, propertyDirectoryById, propertyLabel, rows]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Hợp đồng thuê"
        description="Theo dõi bản nháp, bước hoàn tất ký, hiệu lực, gia hạn và chấm dứt theo phạm vi nhà trọ."
      />

      {canManage && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b70]">
              <Plus className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">
                {isInquiryHandoff ? "Soạn hợp đồng từ yêu cầu thuê" : "Tạo bản hợp đồng nháp"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isInquiryHandoff
                  ? "Khu nhà, phòng, người thuê và ngày bắt đầu đã được gán từ yêu cầu. Hãy kiểm tra giá, cọc và ngày thanh toán trước khi tạo."
                  : "Chọn đúng khu nhà, phòng và hồ sơ người thuê. Bản nháp chưa cấp quyền thuê."}
              </p>
            </div>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              createMutation.mutate();
            }}
            className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            <label className="text-sm font-medium">
              Khu nhà
              <select
                required
                value={propertyId}
                onChange={(event) => {
                  setPropertyId(event.target.value);
                  setRoomId("");
                  setResidentId("");
                }}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">Chọn khu nhà</option>
                {propertyOptions.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name} · {property.address_line}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Phòng
              <select
                required
                disabled={!propertyId}
                value={roomId}
                onChange={(event) => {
                  const nextRoomId = event.target.value;
                  setRoomId(nextRoomId);
                  const room = roomOptions.find((item) => item.id === nextRoomId);
                  setMonthlyRent(room ? Number(room.monthly_rent) : undefined);
                }}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">Chọn phòng</option>
                {roomId && !roomOptions.some((room) => room.id === roomId) ? (
                  <option value={roomId}>Phòng từ yêu cầu · đang tải thông tin…</option>
                ) : null}
                {roomOptions.map((room) => (
                  <option key={room.id} value={room.id} disabled={room.status === "OCCUPIED"}>
                    Tầng {room.floor ?? 1} · {room.name} · {room.code}
                    {room.status !== "VACANT"
                      ? ` — ${roomStatusLabels[room.status] ?? room.status}`
                      : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Hồ sơ người thuê
              <select
                required
                disabled={!propertyId}
                value={residentId}
                onChange={(event) => setResidentId(event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="">Chọn người thuê</option>
                {residentId &&
                !residentOptions.some((resident) => resident.id === residentId) ? (
                  <option value={residentId}>
                    Người thuê từ yêu cầu · đang tải thông tin…
                  </option>
                ) : null}
                {residentOptions.map((resident) => (
                  <option key={resident.id} value={resident.id}>
                    {resident.full_name}
                    {resident.phone ? ` · ${resident.phone}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <FormattedNumberInput
              label="Tiền thuê mỗi tháng *"
              min={1}
              step={100_000}
              suffix="₫"
              value={resolvedMonthlyRent}
              onValueChange={setMonthlyRent}
            />
            <FormattedNumberInput
              label="Tiền đặt cọc *"
              min={0}
              step={100_000}
              suffix="₫"
              value={depositAmount}
              onValueChange={setDepositAmount}
            />
            <Input
              label="Ngày thanh toán hàng tháng"
              type="number"
              min="1"
              max="31"
              required
              value={paymentDay}
              onChange={(event) => setPaymentDay(event.target.value)}
            />
            <VietnameseDateField
              label="Ngày bắt đầu"
              value={startDate}
              onChange={setStartDate}
              required
            />
            <VietnameseDateField
              label="Ngày kết thúc (nếu có)"
              value={endDate}
              onChange={setEndDate}
              min={startDate || undefined}
            />
            <div className="flex items-end">
              <Button
                type="submit"
                disabled={!canCreate || createMutation.isPending}
                className="min-h-11 w-full rounded-full"
                leftIcon={<FileSignature className="size-4" />}
              >
                {createMutation.isPending
                  ? "Đang tạo…"
                  : isInquiryHandoff
                    ? "Tạo và gán bản nháp"
                    : "Tạo bản nháp"}
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Danh sách hợp đồng</h2>
            <p className="mt-1 text-sm text-slate-500">
              {propertyId
                ? `Đang lọc theo ${propertyLabel.get(propertyId) ?? "khu nhà"}`
                : "Các hợp đồng trong phạm vi được cấp quyền"}
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays className="size-4" />
            <select
              value={propertyId}
              onChange={(event) => {
                setPropertyId(event.target.value);
                setRoomId("");
                setResidentId("");
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3"
            >
              <option value="">Tất cả khu nhà</option>
              {propertyOptions.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
          role="group"
          aria-label="Lọc theo trạng thái"
        >
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Trạng thái hợp đồng
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {contractFilters.map((item) => (
              <button
                key={item.value || "ALL"}
                type="button"
                aria-pressed={status === item.value}
                onClick={() => {
                  setStatus(item.value);
                  setPage(1);
                }}
                className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium transition ${status === item.value ? "border-[#123b70] bg-[#123b70] text-white shadow-sm" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#123b70] hover:bg-white"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-[24rem]">
          {contracts.isLoading ? (
            <div
              className="min-h-[24rem] animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              aria-label="Đang tải danh sách hợp đồng"
            />
          ) : contracts.isError ? (
            <p
              role="alert"
              className="min-h-[24rem] rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700"
            >
              Không thể tải hợp đồng. Kiểm tra quyền hoặc kết nối API rồi thử lại.
            </p>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[24rem] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              Chưa có hợp đồng trong phạm vi này.
            </div>
          ) : (
            <div className="space-y-4">
              {ownerGroups.map(([ownerId, ownerGroup]) => (
                <section
                  key={ownerId}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                >
                  <header className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {isAdmin ? ownerGroup.ownerName : "Hợp đồng của bạn"}
                      </h3>
                      {isAdmin && ownerGroup.ownerEmail ? (
                        <p className="text-sm text-slate-500">{ownerGroup.ownerEmail}</p>
                      ) : null}
                    </div>
                    <span className="text-xs text-slate-500">
                      {Array.from(ownerGroup.properties.values()).reduce(
                        (count, property) => count + property.contracts.length,
                        0,
                      )}{" "}
                      hợp đồng
                    </span>
                  </header>
                  {[...ownerGroup.properties.entries()].map(
                    ([groupPropertyId, propertyGroup]) => (
                      <div
                        key={groupPropertyId}
                        className="space-y-3 rounded-xl bg-white p-3 sm:p-4"
                      >
                        <h4 className="border-b border-slate-100 pb-2 text-sm font-medium text-slate-700">
                          {propertyGroup.name}
                        </h4>
                        {propertyGroup.contracts.map((contract) => (
                          <ContractActionCard
                            key={contract.id}
                            contract={contract}
                            canManage={canManage}
                            canDownload={canDownload}
                            highlighted={createdContractId === contract.id}
                            roomLabel={roomLabels.get(contract.room_id)}
                            residentLabel={residentLabels.get(contract.resident_id)}
                          />
                        ))}
                      </div>
                    ),
                  )}
                </section>
              ))}
              {totalPages > 1 ? (
                <Pagination
                  meta={{ page, pageSize, total, totalPages }}
                  onPageChange={setPage}
                />
              ) : null}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
