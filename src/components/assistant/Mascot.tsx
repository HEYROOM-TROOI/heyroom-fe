"use client";

import Image from "next/image";
import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Rumi, the floating button that opens the assistant, fixed in the
// bottom-right corner. On the first visit of a browser session Rumi says
// hello: a few hops, then a wave (CSS .rumi-hello in globals.css).

/** Rumi's 3D render, background removed, 320×320 WebP (~18 KB). */
const RUMI_SRC = "/assistant/Rumi/rumi.webp";
const GREETED_KEY = "heyroom:mascot-greeted";

type Props = Omit<ComponentProps<"button">, "children"> & {
  /** Unread personal messages: a red count on Rumi's corner (INBOX_PLACEMENT step 2). */
  badge?: number;
  /** Rumi is walking around the page (live guide), so the corner is empty. */
  away?: boolean;
};

/**
 * The trigger button itself, so Radix `Trigger asChild` can merge its props
 * and ref onto it.
 */
export function Mascot({ className, badge = 0, away = false, ...rest }: Props) {
  const artRef = useRef<HTMLDivElement>(null);

  // Hello, once per browser session; skipped when the user prefers less motion.
  // Marked as seen only when it has played (StrictMode runs effects twice in dev).
  useEffect(() => {
    const art = artRef.current;
    if (!art || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (window.sessionStorage.getItem(GREETED_KEY) === "1") return;
    } catch {
      // Storage blocked: greet anyway.
    }
    const done = () => {
      art.classList.remove("rumi-hello");
      try {
        window.sessionStorage.setItem(GREETED_KEY, "1");
      } catch {
        // Ignore: blocked storage only means greeting again next load.
      }
    };
    art.classList.add("rumi-hello");
    art.addEventListener("animationend", done, { once: true });
    return () => {
      art.removeEventListener("animationend", done);
      art.classList.remove("rumi-hello");
    };
  }, []);

  return (
    <button
      {...rest}
      type="button"
      className={cn(
        "rumi-corner fixed right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 size-12 rounded-2xl transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:right-5 sm:bottom-5 sm:size-16",
        away && "invisible",
        className,
      )}
    >
      <div ref={artRef} className="pointer-events-none absolute inset-0">
        <Image
          src={RUMI_SRC}
          alt=""
          fill
          sizes="64px"
          loading="eager"
          draggable={false}
          className="object-contain drop-shadow-md select-none"
        />
      </div>
      {badge > 0 ? (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#dc2626] px-1 text-[10px] font-semibold text-white ring-2 ring-white"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </button>
  );
}
