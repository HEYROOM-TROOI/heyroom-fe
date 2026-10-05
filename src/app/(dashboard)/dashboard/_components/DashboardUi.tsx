import type { LucideIcon } from "lucide-react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function formatVnd(value: string | number): string {
  const raw = String(value);
  const [whole, fraction = ""] = raw.split(".");
  if (!/^\d+$/.test(whole ?? "")) return `${raw} ₫`;
  const normalized = whole.replace(/^0+(?=\d)/, "");
  const formatted = BigInt(normalized).toLocaleString("vi-VN");
  if (fraction && /[1-9]/.test(fraction)) {
    return `${formatted},${fraction.replace(/0+$/, "")} ₫`;
  }
  return `${formatted} ₫`;
}

export function formatPercent(value: number | null): string {
  return value === null
    ? "Chưa có chỗ cho thuê"
    : `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(value)}%`;
}

export function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(
        date,
      );
}

export function DashboardMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="h-full border-slate-200 shadow-none">
      <CardContent className="flex min-h-32 items-start justify-between gap-4 pt-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight break-words text-[#123b70]">
            {value}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#edf3fb] text-[#123b70]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

export function DashboardSectionTitle({
  title,
  description,
  id,
}: {
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <div className="mb-4">
      <h2 id={id} className="text-lg font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      {description ? (
        <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
      ) : null}
    </div>
  );
}

export function DashboardLoading({ label }: { label: string }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label={label}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}

export function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-rose-700" />
        <div>
          <h2 className="font-semibold text-rose-950">Chưa tải được dữ liệu dashboard</h2>
          <p className="mt-1 text-sm text-rose-800">
            Kiểm tra kết nối hoặc quyền truy cập rồi thử tải lại.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-300 bg-white px-4 text-sm font-medium text-rose-900 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
      >
        <RefreshCw aria-hidden="true" className="size-4" /> Tải lại
      </button>
    </div>
  );
}

export function DashboardEmpty({ title, detail }: { title: string; detail: string }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center"
    >
      <h2 className="font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">{detail}</p>
    </div>
  );
}

export function NotAvailableNote({ items }: { items: string[] }) {
  return (
    <aside
      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
      aria-label="Các tính năng chưa có dữ liệu"
    >
      <p className="text-sm font-semibold text-slate-800">Chưa có dữ liệu vận hành cho</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
        {items.map((item) => (
          <li key={item} className="list-inside list-disc">
            {item}
          </li>
        ))}
      </ul>
    </aside>
  );
}
