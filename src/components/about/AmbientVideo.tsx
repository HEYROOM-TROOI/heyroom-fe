"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A silent looping film over a still picture. The film is fetched only when it comes near the screen, and never for
 * people who asked for less motion or less data: they keep the still picture.
 */
export function AmbientVideo({
  src,
  smallSrc,
  labels,
  buttonClassName,
}: {
  src: string;
  /** Lighter file for phones. */
  smallSrc?: string;
  labels: { pause: string; play: string };
  buttonClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [state, setState] = useState<"still" | "playing" | "paused">("still");

  useEffect(() => {
    const video = ref.current;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (
      !video ||
      connection?.saveData ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return video.pause();
        if (!video.src) {
          const phone = window.matchMedia("(max-width: 767px)").matches;
          video.src = phone && smallSrc ? smallSrc : src;
        }
        // Refused in some battery saving modes: the still picture stays.
        if (!paused.current) video.play().catch(() => {});
      },
      { rootMargin: "120px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src, smallSrc]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    paused.current = !video.paused;
    if (paused.current) {
      video.pause();
      setState("paused");
    } else void video.play().catch(() => {});
  };

  const Icon = state === "paused" ? Play : Pause;
  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setState("playing")}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-700",
          state === "still" ? "opacity-0" : "opacity-100",
        )}
      />
      {state !== "still" && (
        <button
          type="button"
          onClick={toggle}
          aria-label={state === "paused" ? labels.play : labels.pause}
          className={cn(
            "absolute z-10 grid size-11 place-items-center rounded-md text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white",
            buttonClassName,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
