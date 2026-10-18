"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FormattedNumberInputProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "onChange"
> {
  label?: React.ReactNode;
  error?: string;
  value?: number;
  onValueChange: (value: number | undefined) => void;
  maximumFractionDigits?: number;
  suffix?: string;
}

function parseLocalizedNumber(value: string, maximumFractionDigits: number) {
  const sanitized = value.replace(/[^\d,.]/g, "");
  if (!sanitized) return undefined;
  if (maximumFractionDigits === 0) return Number(sanitized.replace(/[.,]/g, ""));

  const decimalIndex = Math.max(sanitized.lastIndexOf(","), sanitized.lastIndexOf("."));
  if (decimalIndex < 0) return Number(sanitized);
  const integer = sanitized.slice(0, decimalIndex).replace(/[.,]/g, "");
  const decimal = sanitized
    .slice(decimalIndex + 1)
    .replace(/[.,]/g, "")
    .slice(0, maximumFractionDigits);
  return Number(`${integer || "0"}.${decimal || "0"}`);
}

export function FormattedNumberInput({
  label,
  error,
  value,
  onValueChange,
  maximumFractionDigits = 0,
  suffix,
  className,
  id,
  ...props
}: FormattedNumberInputProps) {
  const inputId =
    id ?? (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
  const formattedValue =
    value === undefined || Number.isNaN(value)
      ? ""
      : new Intl.NumberFormat("vi-VN", { maximumFractionDigits }).format(value);
  const required = typeof label === "string" && label.endsWith(" *");

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--text-secondary)]">
          {required ? (
            <>
              {label.slice(0, -2)} <span className="text-red-500">*</span>
            </>
          ) : (
            label
          )}
        </label>
      ) : null}
      <div className="relative">
        <input
          {...props}
          id={inputId}
          type="text"
          inputMode={maximumFractionDigits ? "decimal" : "numeric"}
          value={formattedValue}
          onChange={(event) =>
            onValueChange(parseLocalizedNumber(event.target.value, maximumFractionDigits))
          }
          aria-invalid={!!error}
          aria-required={required}
          className={cn(
            "flex h-9 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm text-[var(--text-primary)] shadow-xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-[var(--border-active)] focus-visible:ring-2 focus-visible:ring-[var(--primary-muted)] disabled:cursor-not-allowed disabled:opacity-50",
            suffix && "pr-12",
            error && "border-[var(--danger)] focus-visible:ring-[var(--danger-muted)]",
            className,
          )}
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-slate-500">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
