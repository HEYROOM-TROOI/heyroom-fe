"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock3, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { RentalStepKey, RentalStepState } from "@/lib/api/rentals";

/**
 * Horizontal rental line: one checkpoint per step, filled once verified.
 * Checkpoints rise in one after another, the line draws itself up to the last
 * finished step and the active checkpoint breathes. From tablets up a line that
 * does not fit scrolls sideways and keeps the selected step in view. Phones have no room for a
 * name under every checkpoint: all of them stay in view and the selected one is
 * named below the line.
 */
export function RentalStepper<K extends string = RentalStepKey>({
  steps,
  selected,
  onSelect,
  label,
}: {
  steps: { key: K; state: RentalStepState }[];
  selected?: K | null;
  onSelect?: (key: K) => void;
  /** Other step lines (e.g. owner onboarding) bring their own labels; states/progress texts are shared. */
  label?: (key: K) => string;
}) {
  const t = useTranslations("contracts.rentals");
  const stepLabel = (key: K) =>
    label ? label(key) : t(`steps.${key as RentalStepKey}.label`);
  const scroller = useRef<HTMLOListElement>(null);
  // Start empty for one frame so the line visibly draws up to the reached step.
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  // Steps not built yet ("soon") do not count against the progress.
  const done = steps.filter((step) => step.state === "done").length;
  const total = steps.filter((step) => step.state !== "soon").length;
  const percent = Math.round((done / total) * 100);

  useEffect(() => {
    const active = scroller.current?.querySelector<HTMLElement>("[data-active=true]");
    active?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [selected]);

  const selectedIndex = steps.findIndex((step) => step.key === selected);
  const shown = steps[selectedIndex];
  const next = steps[selectedIndex + 1];
  const chipColor = (state: RentalStepState) =>
    cn(
      state === "done" && "bg-emerald-50 text-emerald-700",
      state === "current" && "bg-[#fff1e5] text-[#b85e15]",
      state === "waiting" && "bg-amber-50 text-amber-700",
      (state === "upcoming" || state === "soon") && "text-slate-400",
    );

  return (
    <div>
      <div className="flex items-center gap-4">
        <p className="shrink-0 text-sm font-semibold text-slate-800">
          {t("progress", { done, total })}
        </p>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={t("progress", { done, total })}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#123b70] to-[#2f6fb8] transition-[width] duration-1000 ease-out motion-reduce:transition-none"
            style={{ width: `${drawn ? percent : 0}%` }}
          />
        </div>
        <span className="w-10 shrink-0 text-right text-sm font-semibold text-[#123b70] tabular-nums">
          {percent}%
        </span>
      </div>
      <ol
        ref={scroller}
        aria-label={t("stepperAria")}
        className="mt-4 flex pt-2 pb-3 sm:mt-6 sm:snap-x sm:[scrollbar-width:none] sm:overflow-x-auto sm:px-1 sm:[&::-webkit-scrollbar]:hidden"
      >
        {steps.map((step, index) => {
          const isSelected = selected === step.key;
          const reached = index > 0 && steps[index - 1]!.state === "done";
          const active = step.state === "current" || step.state === "waiting";
          return (
            <li
              key={step.key}
              data-active={isSelected}
              className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both relative flex min-w-0 flex-1 snap-center flex-col items-center duration-500 motion-reduce:animate-none sm:min-w-[104px]"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              {index > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[18px] right-[calc(50%+22px)] left-[calc(-50%+22px)] h-[3px] -translate-y-1/2 overflow-hidden rounded-full sm:top-5 sm:right-[calc(50%+26px)] sm:left-[calc(-50%+26px)]",
                    step.state === "soon"
                      ? "bg-[repeating-linear-gradient(90deg,#cbd5e1_0_6px,transparent_6px_11px)]"
                      : "bg-slate-200",
                  )}
                >
                  <span
                    className={cn(
                      "block h-full origin-left rounded-full bg-[#123b70] transition-transform duration-700 ease-out motion-reduce:transition-none",
                      drawn && reached && step.state !== "soon" ? "scale-x-100" : "scale-x-0",
                    )}
                    style={{ transitionDelay: `${index * 110}ms` }}
                  />
                </span>
              )}
              <button
                type="button"
                onClick={() => onSelect?.(step.key)}
                aria-current={active ? "step" : undefined}
                aria-label={`${index + 1}. ${stepLabel(step.key)} — ${t(`states.${step.state}`)}`}
                className={cn(
                  "group relative z-10 flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] motion-reduce:transition-none sm:size-10",
                  step.state === "done" &&
                    "border-[#123b70] bg-[#123b70] text-white shadow-[0_6px_14px_-6px_rgba(18,59,112,0.7)]",
                  step.state === "current" && "border-[#b85e15] bg-white text-[#b85e15]",
                  step.state === "waiting" && "border-amber-400 bg-amber-50 text-amber-700",
                  step.state === "upcoming" && "border-slate-300 bg-white text-slate-400",
                  step.state === "soon" &&
                    "border-dashed border-slate-300 bg-slate-50 text-slate-400",
                  isSelected && "ring-4 ring-[#123b70]/10",
                )}
              >
                {active && (
                  // A breathing ring (opacity only) so the last node never overflows the line.
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -inset-[5px] animate-pulse rounded-full border-2 motion-reduce:animate-none",
                      step.state === "current" ? "border-[#b85e15]/35" : "border-amber-400/40",
                    )}
                  />
                )}
                {step.state === "done" ? (
                  <Check
                    className="animate-in zoom-in-50 fill-mode-both size-5 duration-500 motion-reduce:animate-none"
                    style={{ animationDelay: `${index * 110 + 250}ms` }}
                    strokeWidth={3}
                    aria-hidden
                  />
                ) : step.state === "waiting" ? (
                  <Clock3 className="size-4" aria-hidden />
                ) : step.state === "soon" ? (
                  <Lock className="size-4" aria-hidden />
                ) : (
                  index + 1
                )}
              </button>
              <span
                className={cn(
                  "mt-2.5 hidden px-1 text-center text-xs leading-4 font-semibold transition-colors sm:block",
                  step.state === "done" ? "text-[#123b70]" : "text-slate-500",
                  active && "text-slate-900",
                  isSelected &&
                    "underline decoration-[#b85e15] decoration-2 underline-offset-4",
                )}
              >
                {stepLabel(step.key)}
              </span>
              <span
                className={cn(
                  "mt-1.5 hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:block",
                  chipColor(step.state),
                )}
              >
                {t(`states.${step.state}`)}
              </span>
            </li>
          );
        })}
      </ol>
      {shown && (
        <div className="mt-1 sm:hidden">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="font-semibold text-slate-900">
              {selectedIndex + 1}. {stepLabel(shown.key)}
            </p>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                chipColor(shown.state),
              )}
            >
              {t(`states.${shown.state}`)}
            </span>
          </div>
          {next && (
            <p className="mt-1 text-sm text-slate-500">
              {t("nextStep", { step: stepLabel(next.key) })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
