"use client";

import { useEffect, useRef } from "react";
import { Eraser } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Hand-drawn signature box (mouse, pen or finger). Emits a transparent PNG data
 * URL after every stroke, or null once cleared. Native canvas + pointer events,
 * so no signature library is shipped.
 */
export function SignaturePad({ onChange }: { onChange: (image: string | null) => void }) {
  const t = useTranslations("contracts.contracts.esign");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    // Draw at device resolution so the stored PNG stays crisp when printed.
    const ratio = Math.max(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    const context = canvas.getContext("2d")!;
    context.scale(ratio, ratio);
    context.lineWidth = 2.2;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#0f2a55";
  }, []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top] as const;
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const context = event.currentTarget.getContext("2d")!;
    const [x, y] = point(event);
    drawing.current = true;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 0.1, y + 0.1);
    context.stroke();
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d")!;
    const [x, y] = point(event);
    context.lineTo(x, y);
    context.stroke();
    dirty.current = true;
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (dirty.current) onChange(canvasRef.current!.toDataURL("image/png"));
  };

  const clear = () => {
    const canvas = canvasRef.current!;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    dirty.current = false;
    onChange(null);
  };

  return (
    <div>
      <div className="relative rounded-xl border-2 border-dashed border-[#123b70]/40 bg-white">
        <canvas
          ref={canvasRef}
          aria-label={t("padLabel")}
          role="img"
          className="block h-40 w-full cursor-crosshair touch-none sm:h-44"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
        />
        <span className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-slate-300" />
        <span className="pointer-events-none absolute bottom-2 left-6 text-xs text-slate-400">
          {t("padHint")}
        </span>
      </div>
      <button
        type="button"
        onClick={clear}
        className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
      >
        <Eraser className="size-4" aria-hidden /> {t("clear")}
      </button>
    </div>
  );
}
