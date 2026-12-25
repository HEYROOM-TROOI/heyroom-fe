"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { PointerEvent } from "react";
import { usePublicListingCount } from "@/lib/api/public-marketplace";
import { cn } from "@/lib/utils";

/** Million VND a month. The top step means "any price", so dearer rooms are never hidden. */
const MIN = 1.5;
const MAX = 6;
const STEP = 0.5;
export const DEFAULT_BUDGET = 3;

/** Drawn by task-evidence/BUDGET-PIG/2026-12-25/gen.py, all in the same 660 x 574 frame. */
const art = (name: string) => `/landing/budget-pig/${name}.webp`;
const layer = "pointer-events-none absolute inset-0 size-full select-none";

/** A see-through piggy bank: the money inside rises and falls with the highest rent. */
export function BudgetPig({
  value,
  onChange,
  vertical = false,
  renderLink,
}: {
  value: number;
  onChange: (value: number) => void;
  /** Mouse layout: upright slider and the pig itself can be dragged. */
  vertical?: boolean;
  renderLink: (href: string, children: React.ReactNode) => React.ReactNode;
}) {
  const t = useTranslations("public.header.mega.budget");
  const anyPrice = value >= MAX;
  const maxRent = anyPrice ? undefined : value * 1_000_000;
  const count = usePublicListingCount(maxRent);
  const label = anyPrice ? t("any") : t("range", { max: value });
  const fill = (value - MIN) / (MAX - MIN);

  // Capture keeps the menu open while the mouse is dragged past its edge.
  const capture = (event: PointerEvent<HTMLElement>) =>
    event.currentTarget.setPointerCapture(event.pointerId);
  const dragTo = (event: PointerEvent<HTMLElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const level = (0.85 - (event.clientY - box.top) / box.height) / 0.65;
    const next = Math.round((MIN + level * (MAX - MIN)) / STEP) * STEP;
    onChange(Math.min(MAX, Math.max(MIN, next)));
  };

  return (
    <div className={cn(!vertical && "max-w-64")}>
      <p className="text-lg font-semibold text-[#123b70] tabular-nums">{label}</p>
      <div className={cn("mt-2 flex", vertical ? "items-center gap-2" : "flex-col gap-1")}>
        <div
          className={cn(
            "relative aspect-[660/574] min-w-0 flex-1",
            vertical && "cursor-ns-resize touch-none",
          )}
          {...(vertical && {
            onPointerDown: (event: PointerEvent<HTMLElement>) => {
              capture(event);
              dragTo(event);
            },
            onPointerMove: dragTo,
          })}
        >
          <Image src={art("back")} alt="" fill unoptimized className={layer} />
          <div
            className={cn(layer, "overflow-hidden")}
            style={{
              maskImage: `url(${art("mask")})`,
              maskSize: "100% 100%",
            }}
          >
            <div
              className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"
              style={{ transform: `translateY(${68 - fill * 62}%)` }}
            >
              <Image
                src={art("money")}
                alt=""
                width={1000}
                height={534}
                unoptimized
                className="absolute top-0 -left-[22.5%] w-[145%] max-w-none"
              />
            </div>
          </div>
          <Image src={art("front")} alt="" fill unoptimized className={layer} />
        </div>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          onPointerDown={vertical ? capture : undefined}
          aria-label={t("slider")}
          aria-valuetext={label}
          className={cn(
            "cursor-pointer accent-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
            vertical
              ? "h-32 w-5 shrink-0 [direction:rtl] [writing-mode:vertical-lr]"
              : "h-11 w-full",
          )}
        />
      </div>
      <div className="mt-2" aria-live="polite">
        {count === 0 ? (
          <p className="flex h-11 items-center justify-center rounded-md bg-slate-100 px-2 text-center text-sm text-slate-600">
            {t("none")}
          </p>
        ) : (
          renderLink(
            maxRent ? `/find-room?maxPrice=${maxRent}` : "/find-room",
            <>
              <Search className="size-[18px] shrink-0" aria-hidden="true" />
              {count === undefined ? t("see") : t("seeCount", { count })}
            </>,
          )
        )}
      </div>
    </div>
  );
}
