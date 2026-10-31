"use client";

import React, { useState, useRef, useCallback, useMemo, useEffect, memo } from "react";
import {
  FileSpreadsheet,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  TriangleAlert,
  Loader2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  importResidentsExcel,
  downloadResidentImportTemplate,
} from "@/api/endpoints/residents";
import {
  ImportFieldError,
  ImportFailedRow,
  ImportResult,
  MultiStatusData,
  ValidationErrorObject,
  ApiErrorBody,
  ApiError,
  ExcelImportDialogProps,
} from "@/app/[locale]/(dashboard)/tenants/_types";
import {
  FIELD_LABEL_MAP,
  FIELD_GUIDE,
  PAGE_SIZE,
} from "@/app/[locale]/(dashboard)/tenants/_constants";

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatFallback(errVal: unknown, unknownLabel: string): string {
  if (!errVal) return "";
  if (typeof errVal === "string") return errVal;
  if (Array.isArray(errVal)) {
    return errVal
      .map((item) => formatFallback(item, unknownLabel))
      .filter(Boolean)
      .join("; ");
  }
  if (typeof errVal === "object" && errVal !== null) {
    const obj = errVal as Record<string, unknown>;
    if (typeof obj.message === "string") return obj.message;
    if (obj.field && obj.code) return `${obj.field}: ${obj.code}`;
  }
  try {
    return JSON.stringify(errVal);
  } catch {
    return unknownLabel;
  }
}

function normalizeErrors(raw: unknown, unknownLabel: string): ImportFieldError[] {
  if (!raw) return [{ field: "_", code: "UNKNOWN", message: unknownLabel }];
  if (typeof raw === "string") {
    return [{ field: "_", code: "UNKNOWN", message: raw || unknownLabel }];
  }
  if (Array.isArray(raw)) {
    return raw.map((item: unknown) => {
      if (typeof item === "string") {
        return { field: "_", code: "UNKNOWN", message: item };
      }
      const obj = item as Record<string, unknown>;
      const msgObj = obj.message as { vi?: string; en?: string } | undefined;
      const msg =
        msgObj?.vi ??
        msgObj?.en ??
        formatFallback(obj.message, unknownLabel) ??
        formatFallback(item, unknownLabel);
      return {
        field: (obj.field as string) || "_",
        code: (obj.code as string) || "UNKNOWN",
        message: msg || unknownLabel,
      };
    });
  }
  const obj = raw as Record<string, unknown>;
  return [
    {
      field: (obj.field as string) || "_",
      code: (obj.code as string) || "UNKNOWN",
      message: formatFallback(raw, unknownLabel) || unknownLabel,
    },
  ];
}

// ── Sub-components ─────────────────────────────────────────────────────────────

// Drop zone for file selection
const DropZone = memo(function DropZone({
  onFile,
  isDragging,
  setIsDragging,
  isLoading,
}: {
  onFile: (file: File) => void;
  isDragging: boolean;
  setIsDragging: (v: boolean) => void;
  isLoading: boolean;
}) {
  const t = useTranslations("tenants");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile, setIsDragging],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !isLoading && inputRef.current?.click()}
      className={cn(
        "relative flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-12 transition-all duration-200 select-none",
        isLoading && "pointer-events-none opacity-60",
        isDragging
          ? "border-[var(--primary)] bg-[var(--primary-light)]"
          : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--primary)] hover:bg-[var(--primary-light)]",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />

      <div className="relative">
        {isDragging && (
          <span className="absolute inset-0 animate-ping rounded-full bg-[var(--primary-light)]" />
        )}
        <div
          className={cn(
            "flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm transition-colors",
            isDragging ? "bg-[var(--primary)] text-white" : "bg-white text-[var(--primary)]",
          )}
        >
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-8 w-8" />
          )}
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          {isLoading
            ? t("excelImport.dropzone.uploading")
            : isDragging
              ? t("excelImport.dropzone.dragging")
              : t("excelImport.dropzone.idle")}
        </p>
        {!isLoading && (
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {t("excelImport.dropzone.or")}{" "}
            <span className="text-[var(--primary)] underline">
              {t("excelImport.dropzone.chooseFile")}
            </span>{" "}
            · .xlsx, .xls
          </p>
        )}
      </div>
    </div>
  );
});

// Field guide shown before file selection
const FieldGuide = memo(function FieldGuide() {
  const t = useTranslations("tenants");
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
      <p className="mb-2 text-xs font-semibold text-[var(--text-muted)] uppercase">
        {t("excelImport.guideTitle")}
      </p>
      <div className="flex flex-wrap gap-2">
        {FIELD_GUIDE.map((f) => (
          <span
            key={f.key}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
              f.required
                ? "bg-[var(--primary-light)] text-[var(--primary)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]",
            )}
          >
            {t(f.key)}
            {f.required && <span className="text-[var(--danger)]">*</span>}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        <span className="font-medium text-[var(--text-secondary)]">
          {t("excelImport.guideNoteLabel")}
        </span>{" "}
        {t("excelImport.guideNote")}
      </p>
    </div>
  );
});

// Result panel after a completed import
const ImportResultPanel = memo(function ImportResultPanel({
  result,
  fileName,
  onReset,
}: {
  result: ImportResult;
  fileName: string;
  onReset: () => void;
}) {
  const t = useTranslations("tenants");
  const [page, setPage] = useState(1);
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(result.failed.length / PAGE_SIZE)),
    [result.failed.length],
  );
  const pagedFailed = useMemo(
    () => result.failed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [result.failed, page],
  );

  const isAllSuccess = result.status === 200;
  const isPartial = result.status === 207;
  const isAllFailed = result.status === 422;

  return (
    <div className="flex flex-col gap-4">
      {/* Banner */}
      {isAllSuccess && (
        <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--success)_25%,transparent)] bg-[var(--success-light)] px-4 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success)]" />
          <div>
            <p className="text-sm font-semibold text-[var(--success)]">
              {t("excelImport.result.allSuccess")}
            </p>
            <p className="text-xs text-[var(--success)] opacity-80">
              {t("excelImport.result.allSuccessDetail", {
                count: result.successCount,
                fileName,
              })}
            </p>
          </div>
        </div>
      )}

      {isPartial && (
        <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--warning)_30%,transparent)] bg-[var(--warning-light)] px-4 py-3">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning)]" />
          <div>
            <p className="text-sm font-semibold text-[var(--warning)]">
              {t("excelImport.result.partial", {
                success: result.successCount,
                failed: result.failed.length,
              })}
            </p>
            <p className="text-xs text-[var(--warning)] opacity-80">
              {t("excelImport.result.partialDetail")}
            </p>
          </div>
        </div>
      )}

      {isAllFailed && (
        <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] bg-[var(--danger-light)] px-4 py-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" />
          <div>
            <p className="text-sm font-semibold text-[var(--danger)]">
              {t("excelImport.result.allFailed", { failed: result.failed.length })}
            </p>
            <p className="text-xs text-[var(--danger)] opacity-80">
              {t("excelImport.result.allFailedDetail")}
            </p>
          </div>
        </div>
      )}

      {/* Summary chips */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {result.successCount > 0 && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              {t("excelImport.result.successCount", { count: result.successCount })}
            </Badge>
          )}
          {result.failed.length > 0 && (
            <Badge variant="danger">
              <AlertCircle className="h-3 w-3" />
              {t("excelImport.result.failedCount", { count: result.failed.length })}
            </Badge>
          )}
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-secondary)]"
        >
          <X className="h-3.5 w-3.5" />
          {t("excelImport.result.importOther")}
        </button>
      </div>

      {/* Error table */}
      {result.failed.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-[var(--border)]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[var(--surface-subtle)]">
                  <TableHead className="w-20">{t("excelImport.errorTable.row")}</TableHead>
                  <TableHead className="w-32">{t("excelImport.errorTable.column")}</TableHead>
                  <TableHead>{t("excelImport.errorTable.errorCode")}</TableHead>
                  <TableHead>{t("excelImport.errorTable.error")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedFailed.map((row: ImportFailedRow) =>
                  row.errors.map((err, idx) => (
                    <TableRow
                      key={`${row.row}-${idx}`}
                      className={cn(idx === 0 && "bg-red-50/60")}
                    >
                      <TableCell className="font-mono text-sm font-medium text-[var(--danger)] tabular-nums">
                        {idx === 0 ? `#${row.row}` : ""}
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)]">
                        {FIELD_LABEL_MAP[err.field]
                          ? t(FIELD_LABEL_MAP[err.field])
                          : err.field}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-[var(--text-muted)]">
                        {err.code}
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-primary)]">
                        {err.message}
                      </TableCell>
                    </TableRow>
                  )),
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
              <p className="text-xs text-[var(--text-muted)]">
                {t("excelImport.pageInfo", { page, total: totalPages })}
              </p>
              <div className="flex gap-1">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  aria-label={t("excelImport.prevPageAria")}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--border)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  aria-label={t("excelImport.nextPageAria")}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--border)] disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

// ── Main Dialog ───────────────────────────────────────────────────────────────

export function ExcelImportDialog({ open, onOpenChange, onSuccess }: ExcelImportDialogProps) {
  const t = useTranslations("tenants");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [fileName, setFileName] = useState("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const hasResult = result !== null;
  const didSucceed = result?.successCount && result.successCount > 0;

  const handleReset = useCallback(() => {
    setResult(null);
    setFileName("");
    setUploadError(null);
  }, []);

  const handleClose = useCallback(() => {
    onOpenChange(false);
    resetTimerRef.current = setTimeout(handleReset, 300);
  }, [onOpenChange, handleReset]);

  const handleFile = useCallback(
    async (file: File) => {
      const unknownLabel = t("excelImport.unknownError");
      setIsUploading(true);
      setUploadError(null);
      setResult(null);
      setFileName(file.name);

      try {
        const res = await importResidentsExcel({ file });
        // If it reaches here, it's a 200 OK (since custom-instance rejects >= 400)
        const rows = Array.isArray((res as { data?: unknown[] })?.data)
          ? (res as { data: unknown[] }).data
          : [];
        const importRes: ImportResult = {
          status: 200,
          successCount: rows.length,
          failed: [],
          raw: res,
        };
        setResult(importRes);

        if (importRes.successCount > 0) {
          onSuccess?.();
        }
      } catch (err: unknown) {
        const errWithStatus = err as ApiError;
        const status = errWithStatus.status as 200 | 207 | 422;
        const body = errWithStatus.data as ApiErrorBody | undefined;

        if (status === 207) {
          const multi = body?.data as MultiStatusData | undefined;
          const successful = multi?.successful ?? [];
          const failed: ImportFailedRow[] = (multi?.failed ?? []).map(
            (f: { row: number; error: unknown }) => ({
              row: f.row,
              errors: normalizeErrors(f.error, unknownLabel),
            }),
          );
          const importRes: ImportResult = {
            status,
            successCount: successful.length,
            failed,
            raw: body,
          };
          setResult(importRes);
          if (importRes.successCount > 0) onSuccess?.();
        } else if (status === 422) {
          const errors: ImportFailedRow[] = (body?.errors ?? []).map(
            (e: ValidationErrorObject, idx: number) => ({
              row: e.row ?? idx + 2,
              errors: normalizeErrors(e.error ?? e, unknownLabel),
            }),
          );
          setResult({ status, successCount: 0, failed: errors, raw: body });
        } else {
          const msg =
            body?.message ?? errWithStatus.message ?? t("excelImport.uploadErrorDefault");
          setUploadError(msg);
          setFileName("");
        }
      } finally {
        setIsUploading(false);
      }
    },
    [onSuccess, t],
  );

  const handleDownloadTemplate = useCallback(async () => {
    setIsDownloading(true);
    try {
      const data = await downloadResidentImportTemplate();
      const blob = new Blob([data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mau_import_cu_dan.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Silent — browser will show nothing if download fails
    } finally {
      setIsDownloading(false);
    }
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        title={t("excelImport.title")}
        description={t("excelImport.description")}
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
      >
        <div className="flex flex-col gap-4">
          {/* Download template button */}
          {!hasResult && (
            <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[var(--primary)]" />
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("excelImport.noTemplate")}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownloadTemplate}
                loading={isDownloading}
                disabled={isDownloading}
                leftIcon={<Download className="h-3.5 w-3.5" />}
              >
                {t("excelImport.downloadTemplate")}
              </Button>
            </div>
          )}

          {/* Drop zone (shown before upload or on reset) */}
          {!hasResult && (
            <DropZone
              onFile={handleFile}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
              isLoading={isUploading}
            />
          )}

          {/* Upload error */}
          {uploadError && (
            <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] bg-[var(--danger-light)] p-4">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
              <div>
                <p className="text-sm font-medium text-[var(--danger)]">
                  {t("excelImport.uploadFailed")}
                </p>
                <p className="mt-0.5 text-xs text-[var(--danger)] opacity-80">{uploadError}</p>
              </div>
            </div>
          )}

          {/* Field guide (shown before upload) */}
          {!hasResult && !isUploading && <FieldGuide />}

          {/* Result panel */}
          {hasResult && (
            <ImportResultPanel result={result} fileName={fileName} onReset={handleReset} />
          )}
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={handleClose} disabled={isUploading}>
            {didSucceed ? t("excelImport.close") : t("excelImport.cancel")}
          </Button>
          {hasResult && result.failed.length > 0 && (
            <Button
              variant="secondary"
              onClick={handleReset}
              leftIcon={<Upload className="h-4 w-4" />}
            >
              {t("excelImport.reupload")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
