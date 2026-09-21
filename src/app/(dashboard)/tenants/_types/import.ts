export interface ImportFieldError {
  field: string;
  code: string;
  message: string;
}

export interface ImportFailedRow {
  row: number;
  errors: ImportFieldError[];
}

export interface ImportResult {
  /** HTTP status trả về từ server: 200 | 207 | 422 */
  status: 200 | 207 | 422;
  successCount: number;
  failed: ImportFailedRow[];
  raw: unknown;
}

export interface MultiStatusData {
  successful: unknown[];
  failed: { row: number; error: unknown }[];
}

export interface ValidationErrorObject {
  row?: number;
  error?: unknown;
  message?: unknown;
  field?: string;
  code?: string;
  [key: string]: unknown;
}

export interface ApiErrorBody {
  errors?: ValidationErrorObject[];
  message?: string;
  data?: MultiStatusData;
}

export interface ApiError extends Error {
  status?: number;
  data?: unknown;
}

export interface ExcelImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Callback after a successful (or partial) import so parent can refetch */
  onSuccess?: () => void;
}
