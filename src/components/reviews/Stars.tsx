"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";

const FIVE = [1, 2, 3, 4, 5];

/** Read-only stars; averages fill the last star partly. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const t = useTranslations("reviews");
  const fmt = useFormat();
  const row = (style: string) =>
    FIVE.map((star) => <Star key={star} className={cn("size-full shrink-0", style)} />);
  return (
    <span
      role="img"
      aria-label={t("starsAria", { value: fmt.number(value) })}
      className={cn("relative inline-block h-4 w-20", className)}
    >
      <span className="absolute inset-0 grid grid-cols-5">
        {row("fill-slate-200 text-slate-200")}
      </span>
      <span
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${(value / 5) * 100}%` }}
      >
        <span className="grid h-full grid-cols-5" style={{ width: `${(5 / value) * 100}%` }}>
          {row("fill-amber-400 text-amber-400")}
        </span>
      </span>
    </span>
  );
}

/** Five radio buttons drawn as stars: works with a mouse, a finger, the arrow keys and a screen reader. */
export function StarPicker({
  value,
  onChange,
  label,
  disabled = false,
}: {
  value: number | null;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
}) {
  const t = useTranslations("reviews");
  const name = useId();
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value ?? 0;
  return (
    <fieldset disabled={disabled} className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <legend className="sr-only">{label}</legend>
      <div className="-ml-1.5 flex" onMouseLeave={() => setHovered(null)}>
        {FIVE.map((star) => (
          <label
            key={star}
            onMouseEnter={() => setHovered(star)}
            // `relative` keeps the hidden radio here: focusing it must not scroll the page away.
            className="relative cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-[#123b70] has-disabled:cursor-wait"
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
              aria-label={t(`picker.${star}`)}
            />
            <Star
              aria-hidden
              className={cn(
                "size-7 transition-colors",
                star <= shown ? "fill-amber-400 text-amber-400" : "text-slate-300",
              )}
            />
          </label>
        ))}
      </div>
      <span className="text-sm font-medium text-slate-600" aria-hidden>
        {shown ? t(`picker.${shown}`) : label}
      </span>
    </fieldset>
  );
}
