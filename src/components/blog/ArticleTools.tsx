"use client";

import { useEffect, useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";

/** Thin bar at the top of the window that fills while the article body scrolls past. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const target = document.getElementById(targetId);
      if (!target || !bar.current) return;
      const { top, height } = target.getBoundingClientRect();
      const distance = Math.max(1, height - window.innerHeight * 0.6);
      const done = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - top) / distance));
      bar.current.style.transform = `scaleX(${done})`;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    // The page scrolls inside <body>; scroll events do not bubble, so listen while they come down.
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [targetId]);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1" aria-hidden>
      <div
        ref={bar}
        className="h-full origin-left bg-[#f08a24]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

type Heading = { id: string; label: string };

/** Links to the sections of the article; the one being read is marked. */
export function ArticleContents({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const onScroll = () => {
      const passed = headings.filter(
        ({ id }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160,
      );
      setCurrent(passed.at(-1)?.id ?? null);
    };
    onScroll();
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, [headings]);
  return (
    <ol className="border-l border-[#e8e2d8]">
      {headings.map(({ id, label }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className={cn(
              "-ml-px block border-l-2 py-2 pl-4 text-sm leading-6 transition-colors focus-visible:outline-2 focus-visible:outline-[#123b70]",
              current === id
                ? "border-brand-orange font-semibold text-[#123b70]"
                : "border-transparent text-slate-600 hover:text-[#123b70]",
            )}
          >
            {label}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** The phone's own share sheet where there is one, otherwise copies the link. */
export function ShareButton({ title }: { title: string }) {
  const t = useTranslations("public.blog");
  const share = async () => {
    const url = window.location.href.split("#")[0];
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      // Rejects when the reader closes the sheet; nothing to report.
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("linkCopied"));
    } catch {
      toast.error(t("linkCopyFailed"));
    }
  };
  return (
    <button
      type="button"
      onClick={() => void share()}
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-[#123b70] hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
    >
      <Share2 className="size-4" aria-hidden /> {t("share")}
    </button>
  );
}
