"use client";

import { useRef, useState } from "react";
import { ExternalLink, FileText, Loader2, Plus, Save, Upload, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";
import {
  useCreateResidenceRecord,
  useResidenceRecords,
  useResident,
  useUpdateResidenceRecord,
  type ResidenceRecordStatus,
} from "@/lib/api/resident-domain";
import { useUploadMultipleFiles, getFileLink } from "@/api/endpoints/files";

const statusOptions = [
  { value: "IN_PROGRESS", label: "Đang xử lý" },
  { value: "AVAILABLE", label: "Đã có hồ sơ" },
  { value: "NOT_AVAILABLE", label: "Chưa có hồ sơ" },
];

const statusLabels: Record<ResidenceRecordStatus, string> = {
  NOT_AVAILABLE: "Chưa có hồ sơ",
  IN_PROGRESS: "Đang xử lý",
  AVAILABLE: "Đã có hồ sơ",
};

type ResidenceRecordFormOverrides = {
  status: ResidenceRecordStatus;
  startDate: string;
  endDate: string;
  note: string;
  fileIds: string[];
};

interface ResidenceRecordPanelProps {
  residentId: string | null;
  onClose?: () => void;
}

export function ResidenceRecordPanel({ residentId, onClose }: ResidenceRecordPanelProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const residentQuery = useResident(residentId ?? "");
  const recordsQuery = useResidenceRecords({
    resident_id: residentId ?? undefined,
    page: 1,
    pageSize: 50,
  });
  const createRecord = useCreateResidenceRecord();
  const updateRecord = useUpdateResidenceRecord();
  const uploadFiles = useUploadMultipleFiles();
  const records = recordsQuery.data?.data?.rows ?? [];
  const latestRecord = records[0] ?? null;
  const [recordId, setRecordId] = useState<string | null>(null);
  const [newRecord, setNewRecord] = useState(false);
  const [formOverrides, setFormOverrides] = useState<Partial<ResidenceRecordFormOverrides>>(
    {},
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const selectedRecord =
    records.find((record) => record.id === recordId) ?? (!newRecord ? latestRecord : null);
  const status = formOverrides.status ?? selectedRecord?.status ?? "IN_PROGRESS";
  const startDate = formOverrides.startDate ?? selectedRecord?.residence_start_date ?? "";
  const endDate = formOverrides.endDate ?? selectedRecord?.residence_end_date ?? "";
  const note = formOverrides.note ?? selectedRecord?.processing_note ?? "";
  const fileIds = formOverrides.fileIds ?? selectedRecord?.file_ids ?? [];
  const setField = <K extends keyof ResidenceRecordFormOverrides>(
    field: K,
    value: ResidenceRecordFormOverrides[K],
  ) => {
    setFormOverrides((current) => ({ ...current, [field]: value }));
  };

  const resetForNewRecord = () => {
    setRecordId(null);
    setNewRecord(true);
    setFormOverrides({});
    setPendingFiles([]);
  };

  const handleSelectFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    const accepted = selected.filter((file) => {
      const validType = ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
        file.type,
      );
      if (!validType) toast.error(`${file.name}: chỉ nhận JPG, PNG, WEBP hoặc PDF.`);
      if (file.size > 10 * 1024 * 1024) toast.error(`${file.name}: dung lượng tối đa 10 MB.`);
      return validType && file.size <= 10 * 1024 * 1024;
    });
    if (fileIds.length + pendingFiles.length + accepted.length > 10) {
      toast.error("Mỗi hồ sơ có tối đa 10 file minh chứng.");
    } else {
      setPendingFiles((current) => [...current, ...accepted]);
    }
    event.target.value = "";
  };

  const handleOpenFile = async (id: string) => {
    try {
      const response = await getFileLink(id, { mode: "view" });
      if (response.data?.fallback_endpoint)
        window.open(response.data.fallback_endpoint, "_blank", "noopener,noreferrer");
      else toast.error("Không lấy được liên kết file.");
    } catch (error) {
      toast.apiError(error, "Không thể mở file minh chứng.");
    }
  };

  const handleSave = async () => {
    if (!residentId) return;
    if (status === "AVAILABLE" && !startDate) {
      toast.error("Cần ngày bắt đầu cư trú khi đánh dấu hồ sơ đã có.");
      return;
    }
    if (endDate && startDate && endDate < startDate) {
      toast.error("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");
      return;
    }
    try {
      let nextFileIds = fileIds;
      if (pendingFiles.length) {
        const uploadResponse = await uploadFiles.mutateAsync({
          data: { files: pendingFiles, title: "Hồ sơ cư trú" },
        });
        const uploadedIds = (uploadResponse.data ?? []).map((file) => file.id);
        if (uploadedIds.length !== pendingFiles.length)
          throw new Error("Có file chưa tải lên thành công.");
        nextFileIds = [...fileIds, ...uploadedIds];
      }
      const payload = {
        status,
        processing_note: note.trim() || null,
        residence_start_date: startDate || null,
        residence_end_date: endDate || null,
        file_ids: nextFileIds,
      };
      if (selectedRecord && !newRecord) {
        await updateRecord.mutateAsync({ id: selectedRecord.id, data: payload });
      } else {
        await createRecord.mutateAsync({ resident_id: residentId, ...payload });
      }
      setPendingFiles([]);
      setNewRecord(false);
      await queryClient.invalidateQueries({ queryKey: ["resident-domain"] });
      toast.success("Đã lưu hồ sơ cư trú.");
      onClose?.();
    } catch (error) {
      toast.apiError(error, "Không thể lưu hồ sơ cư trú.");
    }
  };

  const isBusy = createRecord.isPending || updateRecord.isPending || uploadFiles.isPending;
  const resident = residentQuery.data?.data;

  if (!residentId)
    return <p className="text-sm text-slate-500">Chọn cư dân để quản lý hồ sơ cư trú.</p>;
  if (residentQuery.isLoading || recordsQuery.isLoading)
    return <p className="py-8 text-center text-sm text-slate-500">Đang tải hồ sơ…</p>;
  if (residentQuery.isError || recordsQuery.isError || !resident)
    return (
      <p className="py-8 text-center text-sm text-red-600">
        Không tải được thông tin cư dân hoặc hồ sơ cư trú.
      </p>
    );

  const canStartNew = latestRecord?.status === "AVAILABLE" && !newRecord;
  const busyState = isBusy;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Hồ sơ cư trú · {resident.full_name}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Mã hồ sơ và mã cư dân do hệ thống quản lý; chỉ lưu giấy tờ, trạng thái và thời gian
            cư trú.
          </p>
        </div>
        {canStartNew && (
          <Button type="button" variant="outline" onClick={resetForNewRecord}>
            <Plus className="mr-2 size-4" />
            Tạo hồ sơ mới
          </Button>
        )}
      </header>

      {records.length > 1 && !newRecord && (
        <div className="flex flex-wrap gap-2">
          {records.map((record) => (
            <Button
              key={record.id}
              type="button"
              size="sm"
              variant={record.id === selectedRecord?.id ? "primary" : "outline"}
              onClick={() => {
                setRecordId(record.id);
                setNewRecord(false);
                setFormOverrides({});
                setPendingFiles([]);
              }}
            >
              {statusLabels[record.status]} ·{" "}
              {(record.submitted_at ?? record.processing_started_at)
                ? new Date(
                    record.submitted_at ?? record.processing_started_at!,
                  ).toLocaleDateString("vi-VN")
                : record.id.slice(0, 8)}
            </Button>
          ))}
        </div>
      )}

      {latestRecord &&
        !newRecord &&
        latestRecord.status !== "AVAILABLE" &&
        selectedRecord?.id === latestRecord.id && (
          <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            Cư dân đã có hồ sơ đang mở. Hãy tiếp tục cập nhật hồ sơ đó để tránh tạo trùng.
          </p>
        )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium text-slate-700">
          Trạng thái
          <Select
            options={statusOptions}
            value={status}
            onChange={(event) =>
              setField("status", event.target.value as ResidenceRecordStatus)
            }
            disabled={busyState}
          />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-slate-700">
          Ngày bắt đầu cư trú
          <Input
            type="date"
            value={startDate}
            onChange={(event) => setField("startDate", event.target.value)}
            disabled={busyState}
          />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-slate-700">
          Ngày kết thúc cư trú
          <Input
            type="date"
            value={endDate}
            onChange={(event) => setField("endDate", event.target.value)}
            disabled={busyState}
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm font-medium text-slate-700">
        Ghi chú xử lý
        <Textarea
          value={note}
          onChange={(event) => setField("note", event.target.value)}
          rows={3}
          maxLength={5000}
          disabled={busyState}
          placeholder="Ghi chú nội bộ về tình trạng hồ sơ…"
        />
      </label>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-700">
            Minh chứng ({fileIds.length + pendingFiles.length}/10)
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busyState || fileIds.length + pendingFiles.length >= 10}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 size-4" />
            Thêm file
          </Button>
          <input
            ref={fileInputRef}
            className="hidden"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleSelectFiles}
          />
        </div>
        <div className="space-y-2">
          {fileIds.map((id) => (
            <div
              key={id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <FileText className="size-4 shrink-0 text-slate-500" />
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{id}</span>
              <button
                type="button"
                title="Mở file"
                onClick={() => void handleOpenFile(id)}
                className="text-blue-700 hover:text-blue-900"
              >
                <ExternalLink className="size-4" />
              </button>
              <button
                type="button"
                title="Gỡ file khỏi hồ sơ"
                disabled={busyState}
                onClick={() =>
                  setField(
                    "fileIds",
                    fileIds.filter((item) => item !== id),
                  )
                }
                className="text-red-600 hover:text-red-800"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          {pendingFiles.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}`}
              className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm"
            >
              <FileText className="size-4 shrink-0 text-blue-700" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="text-xs text-slate-500">
                {(file.size / 1024).toFixed(1)} KB
              </span>
              <button
                type="button"
                title="Bỏ file"
                disabled={busyState}
                onClick={() =>
                  setPendingFiles((current) => current.filter((_, i) => i !== index))
                }
                className="text-red-600 hover:text-red-800"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          {!fileIds.length && !pendingFiles.length && (
            <p className="rounded-lg border border-dashed border-slate-300 px-4 py-5 text-center text-sm text-slate-500">
              Chưa có file minh chứng.
            </p>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Chấp nhận JPG, PNG, WEBP, PDF; tối đa 10 MB mỗi file. File được quét trước khi gắn
          vào hồ sơ.
        </p>
      </div>

      <footer className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose} disabled={busyState}>
            Đóng
          </Button>
        )}
        <Button type="button" onClick={() => void handleSave()} disabled={busyState}>
          {busyState ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Save className="mr-2 size-4" />
          )}
          {busyState ? "Đang lưu…" : "Lưu hồ sơ"}
        </Button>
      </footer>
    </section>
  );
}
