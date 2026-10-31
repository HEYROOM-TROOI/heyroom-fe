"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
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
  min,
  max,
  step = 1,
  disabled,
  ...props
}: FormattedNumberInputProps) {
  const t = useTranslations("common");
  const inputId =
    id ?? (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
  const formattedValue =
    value === undefined || Number.isNaN(value)
      ? ""
      : new Intl.NumberFormat("vi-VN", { maximumFractionDigits }).format(value);
  const required = typeof label === "string" && label.endsWith(" *");
  const numericMin = min === undefined ? undefined : Number(min);
  const numericMax = max === undefined ? undefined : Number(max);
  const numericStep = Number(step) || 1;
  const updateByStep = (direction: -1 | 1) => {
    const baseValue = value ?? numericMin ?? 0;
    const steppedValue = baseValue + direction * numericStep;
    const nextValue = Math.min(
      numericMax ?? Number.POSITIVE_INFINITY,
      Math.max(numericMin ?? Number.NEGATIVE_INFINITY, steppedValue),
    );
    onValueChange(nextValue);
  };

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
          disabled={disabled}
          value={formattedValue}
          onChange={(event) =>
            onValueChange(parseLocalizedNumber(event.target.value, maximumFractionDigits))
          }
          aria-invalid={!!error}
          aria-required={required}
          className={cn(
            "flex h-9 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm text-[var(--text-primary)] shadow-xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-[var(--border-active)] focus-visible:ring-2 focus-visible:ring-[var(--primary-muted)] disabled:cursor-not-allowed disabled:opacity-50",
            "pr-28",
            error && "border-[var(--danger)] focus-visible:ring-[var(--danger-muted)]",
            className,
          )}
        />
        <div className="absolute inset-y-0 right-1 flex items-center gap-1">
          {suffix ? (
            <span className="pointer-events-none px-1 text-xs text-slate-500">{suffix}</span>
          ) : null}
          <button
            type="button"
            aria-label={t("components.formattedNumberInput.decrease", {
              label:
                typeof label === "string"
                  ? label.replace(" *", "")
                  : t("components.formattedNumberInput.value"),
            })}
            onClick={() => updateByStep(-1)}
            disabled={
              disabled || (numericMin !== undefined && (value ?? numericMin) <= numericMin)
            }
            className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={t("components.formattedNumberInput.increase", {
              label:
                typeof label === "string"
                  ? label.replace(" *", "")
                  : t("components.formattedNumberInput.value"),
            })}
            onClick={() => updateByStep(1)}
            disabled={
              disabled || (numericMax !== undefined && (value ?? numericMax) >= numericMax)
            }
            className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
