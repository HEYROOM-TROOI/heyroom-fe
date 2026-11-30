interface CharCounterProps {
  length: number;
  max: number;
  /** Recommended range hint text, e.g. "Khuyến nghị 50–60 ký tự". */
  hint?: string;
  min?: number;
  idealMax?: number;
}

/** "x/max" counter + optional recommended-length hint (amber outside range). */
export function CharCounter({ length, max, hint, min, idealMax }: CharCounterProps) {
  const outsideRange =
    length > 0 && min !== undefined && idealMax !== undefined
      ? length < min || length > idealMax
      : false;
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs">
      <span className={length > max ? "font-medium text-red-600" : "text-slate-500"}>
        {length}/{max}
      </span>
      {hint && (
        <span className={outsideRange ? "text-amber-600" : "text-slate-400"}>{hint}</span>
      )}
    </p>
  );
}
