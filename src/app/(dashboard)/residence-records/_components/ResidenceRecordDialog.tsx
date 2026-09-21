"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  Loader2,
  Eye,
  Download,
  Play,
  CheckCircle2,
  RotateCcw,
  MapPin,
  Phone,
  User,
  Trash2,
  AlertTriangle,
  CalendarClock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui";
import { toast } from "@/lib/utils/toast";
import {
  useStartResidenceRecordProcessing,
  useUpdateResidenceRecordDetails,
  useUpdateResidenceRecordStatus,
  useReopenResidenceRecord,
} from "@/api/endpoints/residence-records";
import { useUploadMultipleFiles, getFileLink } from "@/api/endpoints/files";
import { useGetResidentById } from "@/api/endpoints/residents";
import { useInvalidate } from "@/lib/query";
import type { ResidentWithResidenceAndDocuments } from "@/api/models/residentWithResidenceAndDocuments";
import type { ResidenceRecordStatusBodyStatus } from "@/api/models/residenceRecordStatusBodyStatus";

const STATUS_LABELS: Record<string, string> = {
  not_registered: "Chưa đăng ký",
  in_progress: "Đang xử lý",
  returned: "Bị trả về",
  registered: "Đã có tạm trú",
  expiring_soon: "Sắp hết hạn",
  expired: "Hết hạn",
  pending_deletion: "Cần xóa tạm trú",
  deleted: "Đã xóa tạm trú",
};

const STATUS_VARIANT: Record<
  string,
  "default" | "warning" | "success" | "danger" | "secondary"
> = {
  not_registered: "secondary",
  in_progress: "warning",
  returned: "danger",
  registered: "success",
  expiring_soon: "warning",
  expired: "danger",
  pending_deletion: "warning",
  deleted: "secondary",
};

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const EDITABLE_STATUSES = ["in_progress", "returned"];
const COMPLETED_STATUSES = ["registered", "expiring_soon", "expired"];
const REOPENABLE_STATUSES = ["registered", "expiring_soon", "expired", "pending_deletion"];

const STATUS_SELECT_OPTIONS = [
  { label: "Đang xử lý", value: "in_progress" },
  { label: "Bị trả về", value: "returned" },
  { label: "Đã có tạm trú", value: "registered" },
  { label: "Sắp hết hạn", value: "expiring_soon" },
  { label: "Hết hạn", value: "expired" },
  { label: "Cần xóa tạm trú", value: "pending_deletion" },
  { label: "Đã xóa tạm trú", value: "deleted" },
];

function getDaysRemaining(expDate: string): number | null {
  if (!expDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expDate);
  exp.setHours(0, 0, 0, 0);
  const diff = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

interface UploadedFile {
  id: string;
  original_name: string;
  mime_type: string;
  size_bytes: number | null;
}

interface ResidenceRecordPanelProps {
  residentId: string | null;
  onClose?: () => void;
}

export function ResidenceRecordPanel({ residentId, onClose }: ResidenceRecordPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const invalidate = useInvalidate();

  const { data: residentData } = useGetResidentById(residentId || "", {
    query: { enabled: !!residentId },
  });
  const resident =
    (residentData?.data as unknown as ResidentWithResidenceAndDocuments) || null;

  const startProcessingMutation = useStartResidenceRecordProcessing();
  const updateDetailsMutation = useUpdateResidenceRecordDetails();
  const updateStatusMutation = useUpdateResidenceRecordStatus();
  const reopenMutation = useReopenResidenceRecord();
  const uploadFilesMutation = useUploadMultipleFiles();

  const [recordId, setRecordId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("not_registered");
  const [recordCode, setRecordCode] = useState("");
  const [registrationDate, setRegistrationDate] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [processor, setProcessor] = useState("");
  const [note, setNote] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmReopen, setConfirmReopen] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [prevResidentId, setPrevResidentId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);

  // Sync state when resident changes (React "adjusting state during render" pattern)
  if (resident && resident.id !== prevResidentId) {
    setPrevResidentId(resident.id);
    const record = resident.residence_record as unknown as {
      id: string;
      status: string;
      record_code: string | null;
      registration_date: string | null;
      expiration_date: string | null;
      processor: string | null;
      note: string | null;
      files?: UploadedFile[];
    } | null;
    if (record) {
      setRecordId(record.id);
      setStatus(record.status);
      setRecordCode(record.record_code || "");
      setRegistrationDate(record.registration_date || "");
      setExpirationDate(record.expiration_date || "");
      setProcessor(record.processor || "");
      setNote(record.note || "");
      setUploadedFiles(record.files || []);
    } else {
      setRecordId(null);
      setStatus("not_registered");
      setRecordCode("");
      setRegistrationDate("");
      setExpirationDate("");
      setProcessor("");
      setNote("");
      setUploadedFiles([]);
    }
    setSelectedFiles([]);
    setConfirmReopen(false);
    setReopenReason("");
  }

  const invalidateAll = async () => {
    await invalidate.resource(["residents"]);
  };

  const handleStartProcessing = async () => {
    if (!resident) return;
    try {
      const result = await startProcessingMutation.mutateAsync({
        id: resident.id,
      });
      const newRecord = result.data;
      if (newRecord) {
        setRecordId(newRecord.id);
        setStatus(newRecord.status);
        toast.success("Đã bắt đầu xử lý hồ sơ cư trú");
        await invalidateAll();
      }
    } catch (error: unknown) {
      toast.apiError(error, "Không thể bắt đầu xử lý hồ sơ");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const valid: File[] = [];
    for (const file of files) {
      if (!ALLOWED_MIME.includes(file.type)) {
        toast.error(`File "${file.name}" không đúng định dạng (JPG/PNG/WEBP/PDF)`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`File "${file.name}" vượt quá 10MB`);
        continue;
      }
      valid.push(file);
    }
    const total = uploadedFiles.length + selectedFiles.length + valid.length;
    if (total > 10) {
      toast.error("Tối đa 10 file minh chứng");
      return;
    }
    setSelectedFiles((prev) => [...prev, ...valid]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveSelected = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!recordId) return;
    if (!registrationDate) {
      toast.error("Vui lòng nhập ngày đăng ký");
      return;
    }
    if (expirationDate && expirationDate < registrationDate) {
      toast.error("Ngày hết hạn phải sau ngày đăng ký");
      return;
    }
    if (uploadedFiles.length + selectedFiles.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 file minh chứng");
      return;
    }

    try {
      // 1. Upload pending files if any
      let allFileIds = uploadedFiles.map((f) => f.id);
      if (selectedFiles.length > 0) {
        setIsUploading(true);
        const uploadResult = await uploadFilesMutation.mutateAsync({
          data: { files: selectedFiles },
        });
        const uploaded = uploadResult.data as unknown as UploadedFile[] | null;
        if (!uploaded || uploaded.length === 0) {
          throw new Error("Upload file thất bại");
        }
        const newFiles: UploadedFile[] = uploaded.map((f) => ({
          id: f.id,
          original_name: f.original_name || "unknown",
          mime_type: f.mime_type || "",
          size_bytes: f.size_bytes ?? null,
        }));
        setUploadedFiles((prev) => [...prev, ...newFiles]);
        allFileIds = [...allFileIds, ...newFiles.map((f) => f.id)];
        setSelectedFiles([]);
        setIsUploading(false);
      }

      // 2. PUT update details
      await updateDetailsMutation.mutateAsync({
        id: recordId,
        data: {
          record_code: recordCode || null,
          registration_date: registrationDate || null,
          expiration_date: expirationDate || null,
          processor: processor || null,
          note: note || null,
          file_ids: allFileIds,
        },
      });

      // 3. PATCH status to registered
      await updateStatusMutation.mutateAsync({
        id: recordId,
        data: { status: "registered" as ResidenceRecordStatusBodyStatus },
      });
      setStatus("registered");
      toast.success("Đã hoàn tất hồ sơ cư trú");
      await invalidateAll();
    } catch (error: unknown) {
      setIsUploading(false);
      toast.apiError(error, "Không thể hoàn tất hồ sơ");
    }
  };

  const handleSaveDetails = async () => {
    if (!recordId) return;
    if (expirationDate && registrationDate && expirationDate < registrationDate) {
      toast.error("Ngày hết hạn phải sau ngày đăng ký");
      return;
    }
    try {
      let allFileIds = uploadedFiles.map((f) => f.id);
      if (selectedFiles.length > 0) {
        setIsUploading(true);
        const uploadResult = await uploadFilesMutation.mutateAsync({
          data: { files: selectedFiles },
        });
        const uploaded = uploadResult.data as unknown as UploadedFile[] | null;
        if (!uploaded || uploaded.length === 0) {
          throw new Error("Upload file thất bại");
        }
        const newFiles: UploadedFile[] = uploaded.map((f) => ({
          id: f.id,
          original_name: f.original_name || "unknown",
          mime_type: f.mime_type || "",
          size_bytes: f.size_bytes ?? null,
        }));
        setUploadedFiles((prev) => [...prev, ...newFiles]);
        allFileIds = [...allFileIds, ...newFiles.map((f) => f.id)];
        setSelectedFiles([]);
        setIsUploading(false);
      }
      await updateDetailsMutation.mutateAsync({
        id: recordId,
        data: {
          record_code: recordCode || null,
          registration_date: registrationDate || null,
          expiration_date: expirationDate || null,
          processor: processor || null,
          note: note || null,
          file_ids: allFileIds,
        },
      });
      toast.success("Đã lưu thông tin hồ sơ");
      await invalidateAll();
    } catch (error: unknown) {
      setIsUploading(false);
      toast.apiError(error, "Không thể lưu thông tin");
    }
  };

  const handleStatusChange = async (newStatus: ResidenceRecordStatusBodyStatus) => {
    if (!recordId) return;
    try {
      await updateStatusMutation.mutateAsync({
        id: recordId,
        data: { status: newStatus },
      });
      setStatus(newStatus);
      setPendingStatus(null);
      toast.success("Đã chuyển trạng thái");
      await invalidateAll();
    } catch (error: unknown) {
      toast.apiError(error, "Không thể chuyển trạng thái");
    }
  };

  const handleReopen = async () => {
    if (!recordId || !reopenReason.trim()) return;
    try {
      await reopenMutation.mutateAsync({
        id: recordId,
        data: { reason: reopenReason },
      });
      setStatus("in_progress");
      setConfirmReopen(false);
      setReopenReason("");
      toast.success("Đã mở lại hồ sơ");
      await invalidateAll();
    } catch (error: unknown) {
      toast.apiError(error, "Không thể mở lại hồ sơ");
    }
  };

  const handleViewFile = async (fileId: string, fileName: string) => {
    try {
      const result = await getFileLink(fileId, { mode: "view" });
      const url = result.data?.fallback_endpoint;
      if (url) {
        window.open(url, "_blank");
      } else {
        toast.error("Không lấy được link xem file");
      }
    } catch (error: unknown) {
      toast.apiError(error, `Không thể xem file "${fileName}"`);
    }
  };

  const handleDownloadFile = async (fileId: string, fileName: string) => {
    try {
      const result = await getFileLink(fileId, { mode: "download" });
      const url = result.data?.fallback_endpoint;
      if (url) {
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        toast.error("Không lấy được link tải file");
      }
    } catch (error: unknown) {
      toast.apiError(error, `Không thể tải file "${fileName}"`);
    }
  };

  const handleRemoveUploadedFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  if (!resident) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const isBusy =
    startProcessingMutation.isPending ||
    updateDetailsMutation.isPending ||
    updateStatusMutation.isPending ||
    reopenMutation.isPending ||
    isUploading;

  const residence = resident.residences?.[0];
  const locationText = residence
    ? [residence.building_name, residence.apartment_name, residence.room_name]
        .filter(Boolean)
        .join(" · ")
    : null;

  const isEditable = EDITABLE_STATUSES.includes(status);
  const isCompleted = COMPLETED_STATUSES.includes(status);
  const isReopenable = REOPENABLE_STATUSES.includes(status);

  return (
    <div className="relative flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Hồ sơ cư trú - {resident.full_name}
          </h3>
          <p className="text-sm text-gray-500">Quản lý hồ sơ cư trú và file minh chứng</p>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {/* Resident info card */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50/60 to-white p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <User className="h-4 w-4 text-gray-500" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                Họ tên
              </p>
              <p className="truncate text-sm font-semibold text-gray-800">
                {resident.full_name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <Phone className="h-4 w-4 text-gray-500" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                SĐT
              </p>
              <p className="truncate text-sm font-semibold text-gray-800">
                {resident.phone || "-"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <MapPin className="h-4 w-4 text-gray-500" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                Vị trí
              </p>
              <p className="truncate text-sm font-semibold text-gray-800">
                {locationText || "Chưa xếp chỗ"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
              <FileText className="h-4 w-4 text-gray-500" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                Trạng thái
              </p>
              {recordId ? (
                <div className="mt-0.5 flex items-center gap-2">
                  <Select
                    options={STATUS_SELECT_OPTIONS}
                    value={pendingStatus ?? status}
                    onChange={(e) => setPendingStatus(e.target.value)}
                    disabled={isBusy}
                    className="w-full"
                  />
                  {pendingStatus && pendingStatus !== status && (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleStatusChange(pendingStatus as ResidenceRecordStatusBodyStatus)
                      }
                      disabled={isBusy}
                      leftIcon={
                        isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : undefined
                      }
                    >
                      {isBusy ? "" : "Lưu"}
                    </Button>
                  )}
                </div>
              ) : (
                <Badge variant={STATUS_VARIANT[status] || "default"} className="mt-0.5">
                  {STATUS_LABELS[status] || status}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Expiration warning banner */}
        {expirationDate &&
          recordId &&
          (() => {
            const daysLeft = getDaysRemaining(expirationDate);
            if (daysLeft === null || daysLeft > 30 || daysLeft < 0) return null;
            const isUrgent = daysLeft <= 7;
            const isWarning = daysLeft <= 15;
            return (
              <div
                className={`flex items-center gap-3 rounded-xl border p-3 ${
                  isUrgent
                    ? "border-red-200 bg-red-50/50"
                    : isWarning
                      ? "border-orange-200 bg-orange-50/50"
                      : "border-yellow-200 bg-yellow-50/50"
                }`}
              >
                <CalendarClock
                  className={`h-5 w-5 shrink-0 ${
                    isUrgent
                      ? "text-red-600"
                      : isWarning
                        ? "text-orange-600"
                        : "text-yellow-600"
                  }`}
                />
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      isUrgent
                        ? "text-red-800"
                        : isWarning
                          ? "text-orange-800"
                          : "text-yellow-800"
                    }`}
                  >
                    {isUrgent
                      ? `Cảnh báo: Còn ${daysLeft} ngày hết hạn tạm trú`
                      : `Lưu ý: Còn ${daysLeft} ngày hết hạn tạm trú`}
                  </p>
                  <p
                    className={`text-xs ${
                      isUrgent
                        ? "text-red-600"
                        : isWarning
                          ? "text-orange-600"
                          : "text-yellow-600"
                    }`}
                  >
                    Ngày hết hạn: {expirationDate}
                  </p>
                </div>
              </div>
            );
          })()}

        {/* State content with animated transitions */}
        <AnimatePresence mode="wait">
          {/* Not registered - start processing */}
          {status === "not_registered" && (
            <motion.div
              key="not_registered"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center gap-4 py-8"
            >
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50"
              >
                <FileText className="h-6 w-6 text-gray-400" />
              </motion.div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Chưa có hồ sơ cư trú</p>
                <p className="mt-1 text-xs text-gray-500">
                  Bắt đầu xử lý để tạo hồ sơ mới cho cư dân này
                </p>
              </div>
              <Button
                onClick={handleStartProcessing}
                disabled={isBusy}
                leftIcon={
                  startProcessingMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )
                }
              >
                {startProcessingMutation.isPending ? "Đang tạo..." : "Bắt đầu xử lý"}
              </Button>
            </motion.div>
          )}

          {/* Editable states: in_progress, returned */}
          {isEditable && recordId && (
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {status === "returned" && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50/50 p-4">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">Hồ sơ bị trả về</p>
                    <p className="text-xs text-red-600">
                      Vui lòng cập nhật thông tin và hoàn tất lại
                    </p>
                  </div>
                </div>
              )}

              {/* Record code */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  Mã hồ sơ
                </label>
                <Input
                  value={recordCode}
                  onChange={(e) => setRecordCode(e.target.value)}
                  placeholder="VD: HS-2026-001"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Ngày đăng ký <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    value={registrationDate}
                    onChange={(e) => setRegistrationDate(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    Ngày hết hạn
                  </label>
                  <Input
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Processor */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  Người xử lý
                </label>
                <Input
                  value={processor}
                  onChange={(e) => setProcessor(e.target.value)}
                  placeholder="Tên người xử lý hồ sơ"
                />
              </div>

              {/* Note */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  Ghi chú
                </label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Ghi chú nội bộ cho admin..."
                />
              </div>

              {/* File upload */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  File minh chứng (1-10, JPG/PNG/WEBP/PDF){" "}
                  <span className="text-red-500">*</span>
                </label>

                {uploadedFiles.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    {uploadedFiles.map((file, idx) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="flex-1 truncate text-sm text-gray-700">
                          {file.original_name}
                        </span>
                        <span className="text-xs text-gray-400 tabular-nums">
                          {file.size_bytes ? `${(file.size_bytes / 1024).toFixed(1)} KB` : ""}
                        </span>
                        <button
                          onClick={() => handleViewFile(file.id, file.original_name)}
                          className="text-gray-400 transition-colors hover:text-blue-500"
                          title="Xem"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadFile(file.id, file.original_name)}
                          className="text-gray-400 transition-colors hover:text-gray-700"
                          title="Tải"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveUploadedFile(idx)}
                          className="text-gray-400 transition-colors hover:text-red-500"
                          disabled={isBusy}
                          title="Xóa"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {selectedFiles.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    {selectedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2"
                      >
                        <Upload className="h-4 w-4 shrink-0 text-blue-500" />
                        <span className="flex-1 truncate text-sm text-gray-700">
                          {file.name}
                        </span>
                        <span className="text-xs text-gray-400 tabular-nums">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                          onClick={() => handleRemoveSelected(idx)}
                          className="text-gray-400 transition-colors hover:text-red-500"
                          disabled={isBusy}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <p className="text-xs text-gray-400">
                      File sẽ được upload khi nhấn &quot;Lưu&quot; hoặc &quot;Hoàn tất hồ
                      sơ&quot;
                    </p>
                  </div>
                )}

                <label
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-6 transition-colors hover:border-gray-300 hover:bg-gray-50/50"
                  htmlFor="residence-file-upload"
                >
                  <Upload className="h-5 w-5 text-gray-300" />
                  <span className="mt-2 text-xs text-gray-400">Chọn file để upload</span>
                  <input
                    ref={fileInputRef}
                    id="residence-file-upload"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={isBusy}
                  />
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <Button variant="outline" onClick={() => onClose?.()} disabled={isBusy}>
                  Đóng
                </Button>
                <Button variant="outline" onClick={handleSaveDetails} disabled={isBusy}>
                  {isBusy ? "Đang lưu..." : "Lưu tạm"}
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isBusy}
                  leftIcon={
                    isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )
                  }
                >
                  {isBusy ? "Đang xử lý..." : "Hoàn tất hồ sơ"}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Completed states: registered, expiring_soon, expired */}
          {isCompleted && recordId && (
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* Completed banner */}
              <div
                className={`flex items-center gap-3 rounded-xl border p-4 ${
                  status === "expired"
                    ? "border-red-200 bg-red-50/50"
                    : status === "expiring_soon"
                      ? "border-orange-200 bg-orange-50/50"
                      : "border-emerald-200 bg-emerald-50/50"
                }`}
              >
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${
                    status === "expired"
                      ? "text-red-600"
                      : status === "expiring_soon"
                        ? "text-orange-600"
                        : "text-emerald-600"
                  }`}
                />
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      status === "expired"
                        ? "text-red-800"
                        : status === "expiring_soon"
                          ? "text-orange-800"
                          : "text-emerald-800"
                    }`}
                  >
                    {status === "expired"
                      ? "Hồ sơ đã hết hạn"
                      : status === "expiring_soon"
                        ? "Hồ sơ sắp hết hạn"
                        : "Hồ sơ đã hoàn tất"}
                  </p>
                  <p
                    className={`text-xs ${
                      status === "expired"
                        ? "text-red-600"
                        : status === "expiring_soon"
                          ? "text-orange-600"
                          : "text-emerald-600"
                    }`}
                  >
                    Có thể mở lại để chỉnh sửa nếu cần
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                    Mã hồ sơ
                  </p>
                  <p className="text-sm font-semibold text-gray-800">{recordCode || "-"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                    Người xử lý
                  </p>
                  <p className="text-sm font-semibold text-gray-800">{processor || "-"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                    Ngày đăng ký
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {registrationDate || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                    Ngày hết hạn
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {expirationDate || "Không giới hạn"}
                  </p>
                </div>
              </div>

              {note && (
                <div>
                  <p className="text-[10px] font-medium tracking-wider text-gray-400 uppercase">
                    Ghi chú
                  </p>
                  <p className="mt-1 text-sm text-gray-600">{note}</p>
                </div>
              )}

              {/* Files */}
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                  File minh chứng
                </p>
                {uploadedFiles.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="flex-1 truncate text-sm text-gray-700">
                          {file.original_name}
                        </span>
                        <span className="text-xs text-gray-400 tabular-nums">
                          {file.size_bytes ? `${(file.size_bytes / 1024).toFixed(1)} KB` : ""}
                        </span>
                        <button
                          onClick={() => handleViewFile(file.id, file.original_name)}
                          className="text-gray-400 transition-colors hover:text-blue-500"
                          title="Xem"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadFile(file.id, file.original_name)}
                          className="text-gray-400 transition-colors hover:text-gray-700"
                          title="Tải"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-300">Không có file</p>
                )}
              </div>

              {/* Actions */}
              <div className="border-t border-gray-100 pt-4">
                {!confirmReopen ? (
                  <div className="flex flex-wrap justify-end gap-2">
                    {status === "registered" && (
                      <Button
                        variant="outline"
                        className="border-orange-400 text-orange-600 hover:bg-orange-50"
                        onClick={() => handleStatusChange("pending_deletion")}
                        disabled={isBusy}
                        leftIcon={<AlertTriangle className="h-4 w-4" />}
                      >
                        Yêu cầu xóa tạm trú
                      </Button>
                    )}
                    {isReopenable && (
                      <Button
                        variant="outline"
                        className="border-amber-400 text-amber-600 hover:bg-amber-50"
                        onClick={() => setConfirmReopen(true)}
                        disabled={isBusy}
                        leftIcon={<RotateCcw className="h-4 w-4" />}
                      >
                        Mở lại hồ sơ
                      </Button>
                    )}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="flex flex-col gap-2"
                  >
                    <label className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                      Lý do mở lại <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      rows={2}
                      placeholder="Nhập lý do mở lại hồ sơ..."
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setConfirmReopen(false);
                          setReopenReason("");
                        }}
                        disabled={isBusy}
                      >
                        Hủy
                      </Button>
                      <Button onClick={handleReopen} disabled={isBusy || !reopenReason.trim()}>
                        {reopenMutation.isPending ? "Đang mở lại..." : "Xác nhận mở lại"}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* pending_deletion state */}
          {status === "pending_deletion" && recordId && (
            <motion.div
              key="pending_deletion"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4">
                <AlertTriangle className="h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-sm font-semibold text-orange-800">Cần xóa tạm trú</p>
                  <p className="text-xs text-orange-600">Hồ sơ đang chờ xóa tạm trú</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange("registered")}
                  disabled={isBusy}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Hủy yêu cầu xóa
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleStatusChange("deleted")}
                  disabled={isBusy}
                  leftIcon={<Trash2 className="h-4 w-4" />}
                >
                  Xác nhận xóa tạm trú
                </Button>
              </div>
            </motion.div>
          )}

          {/* deleted state */}
          {status === "deleted" && recordId && (
            <motion.div
              key="deleted"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center gap-4 py-8"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
                <Trash2 className="h-6 w-6 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Tạm trú đã bị xóa</p>
                <p className="mt-1 text-xs text-gray-500">
                  Hồ sơ vẫn tồn tại nhưng thông tin đã được làm rỗng
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => handleStatusChange("in_progress")}
                disabled={isBusy}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                Khôi phục & xử lý lại
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
