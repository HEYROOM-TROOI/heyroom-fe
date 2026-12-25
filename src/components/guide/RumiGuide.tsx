"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  findStep,
  guideHref,
  guideSteps,
  isSignInPage,
  isStepPage,
  nextStep,
  placeRumi,
  RUMI,
  scrollNeeded,
  type Box,
  isOwnerGuide,
  numberedSteps,
} from "./rumi-guides";
import { useRumiGuide, type GuideRun } from "./rumi-guide-store";

const WALK_MS = 950;
/** A page may still be loading its data: only then does Rumi look for another step, or give up. */
const SETTLE_MS = 700;
/** A dialog closes when it is sent as well as when it is cancelled: wait for the next page before going back. */
const DIALOG_CLOSED_MS = 3_000;
const LOST_MS = 8_000;
const ARRIVE_MS = 20_000;
const WAIT_BUBBLE_MS = 7_000;
const BUTTON =
  "min-h-11 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a33a]";

/**
 * "home": in the corner with nothing to say. "walk": on the way. "point": pointing at the target. "away": the person
 * scrolled the target off the screen. "wait": the sign-in pages. "lost": the target is not on this page.
 */
type Mode = "home" | "walk" | "point" | "away" | "wait" | "lost";
interface View {
  mode: Mode;
  target: Box | null;
  /** The step "Next" leads to, when it is on the page. */
  next: number | null;
}

const HOME: View = { mode: "home", target: null, next: null };

/** The dialog on top, if one is open: the page behind it cannot be used, so Rumi only points inside it. */
const openDialog = () =>
  [...document.querySelectorAll<HTMLElement>('[role="dialog"][data-state="open"]')].pop() ??
  null;

function anchorElement(anchor: string): HTMLElement | null {
  const places = (openDialog() ?? document).querySelectorAll<HTMLElement>(
    `[data-rumi="${anchor}"]`,
  );
  for (const element of places) if (element.getClientRects().length > 0) return element;
  return null;
}

function boxOf(element: HTMLElement): Box {
  const { left, top, width, height } = element.getBoundingClientRect();
  return {
    left: Math.round(left),
    top: Math.round(top),
    width: Math.round(width),
    height: Math.round(height),
  };
}

/**
 * What has to scroll to move the element: <body> on public pages, <main> in the workspaces, a long dialog itself.
 * Null when it is fixed to the screen.
 */
function scrollerOf(element: HTMLElement): Element | null {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const { overflowY, position } = getComputedStyle(node);
    if (
      node !== element &&
      node.scrollHeight > node.clientHeight + 1 &&
      /auto|scroll/.test(overflowY)
    )
      return node;
    if (position === "fixed") return null;
  }
  return document.documentElement;
}

/** The part of the screen Rumi can use: the tenant's bottom bar on phones is left free. */
function screenSize() {
  const bar = document.querySelector<HTMLElement>("[data-bottom-bar]")?.offsetHeight ?? 0;
  return {
    width: document.documentElement.clientWidth,
    height: window.innerHeight - (openDialog() ? 0 : bar),
  };
}

/** Scrolls until the target, Rumi and the bubble fit on the screen; returns how far the target moves. */
function bringIntoView(element: HTMLElement, behavior: ScrollBehavior): number {
  const scroller = scrollerOf(element);
  if (!scroller) return 0;
  const { width, height } = screenSize();
  const wanted = scrollNeeded(boxOf(element), width, height);
  const lowest = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
  const by = Math.round(Math.max(-scroller.scrollTop, Math.min(lowest, wanted)));
  if (Math.abs(by) <= 4) return 0;
  scroller.scrollBy({ top: by, behavior });
  return by;
}

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Rumi's live guide: mounted once for the whole app, shows only while a guide is being given. */
export function RumiGuide() {
  const run = useRumiGuide((state) => state.run);
  const [leaving, setLeaving] = useState<GuideRun | null>(null);
  const [last, setLast] = useState<GuideRun | null>(null);
  if (run !== last) {
    setLast(run);
    // Ended: one more walk back to the corner before Rumi's button takes over again.
    setLeaving(run ? null : last);
  }
  const shown = run ?? leaving;
  if (!shown) return null;
  return createPortal(
    <GuideLayer key={shown.id} run={shown} leaving={!run} onLeft={() => setLeaving(null)} />,
    document.body,
  );
}

function GuideLayer({
  run,
  leaving,
  onLeft,
}: {
  run: GuideRun;
  leaving: boolean;
  onLeft: () => void;
}) {
  const t = useTranslations("assistant.guide");
  const router = useRouter();
  const pathname = usePathname();
  const { start, goTo, arrive, stop } = useRumiGuide.getState();
  const steps = guideSteps(run.guide, run.params);
  const step = steps[run.step];
  const [view, setView] = useState<View>(HOME);
  const [screen, setScreen] = useState({ width: 0, height: 0 });
  const [bubbleHeight, setBubbleHeight] = useState(150);
  const [tucked, setTucked] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const rumiRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const showAgainRef = useRef<() => void>(() => {});

  // Follow the target of the current step on the current page.
  useEffect(() => {
    if (leaving) {
      const timer = setTimeout(onLeft, WALK_MS);
      return () => clearTimeout(timer);
    }
    const all = guideSteps(run.guide, run.params);
    const since = Date.now();
    let element: HTMLElement | null = null;
    let walkingUntil = 0;
    let missingSince = 0;
    let checked = false;

    const update = (next: View) =>
      setView((before) => (JSON.stringify(before) === JSON.stringify(next) ? before : next));

    const isShown = (anchor: string) => !!anchorElement(anchor);

    const walkTo = (target: HTMLElement) => {
      element = target;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Rumi heads for where the target will be once the page has scrolled.
      const box = boxOf(target);
      box.top -= bringIntoView(target, calm ? "instant" : "smooth");
      walkingUntil = Date.now() + WALK_MS;
      checked = false;
      update({ mode: "walk", target: box, next: null });
    };
    showAgainRef.current = () => element && walkTo(element);

    const tick = () => {
      const now = Date.now();
      setScreen((before) => {
        const size = screenSize();
        return before.width === size.width && before.height === size.height ? before : size;
      });
      const found = findStep(all, run.step, pathname, isShown);
      const patience =
        all[run.step]?.dialog && found !== null && found < run.step
          ? DIALOG_CLOSED_MS
          : SETTLE_MS;
      const settled = now - since > SETTLE_MS && now - missingSince > patience;
      if (found !== null) {
        if (!run.arrived) arrive();
        if (found !== run.step) {
          missingSince ||= now;
          if (settled) goTo(found);
          else if (all[run.step]?.dialog) update(HOME);
          return;
        }
        missingSince = 0;
        const current = anchorElement(all[found]!.anchor)!;
        if (!element) return walkTo(current);
        element = current;
        if (now < walkingUntil) return;
        if (!checked) {
          // Pictures that loaded on the way, or an interrupted scroll, may have moved the target.
          checked = true;
          const { top } = boxOf(current);
          if (top < 60 || top > window.innerHeight - 60) bringIntoView(current, "instant");
        }
        const target = boxOf(current);
        const onScreen =
          target.top < screenSize().height - 24 && target.top + target.height > 24;
        const scroller = scrollerOf(current);
        const atEnd =
          scroller && scroller.scrollTop + scroller.clientHeight > scroller.scrollHeight - 80;
        if (all[found]!.reading && !onScreen && atEnd) return goTo(found + 1);
        update({
          mode: onScreen ? "point" : "away",
          target,
          next: nextStep(all, found, pathname, isShown),
        });
        return;
      }
      if (all.some((item) => isStepPage(item, pathname))) {
        if (!run.arrived) arrive();
        // Something else is open on top of the page: wait for it to be closed.
        if (openDialog()) update(HOME);
        else if (now - since > LOST_MS) update({ mode: "lost", target: null, next: null });
        else if (!element) update(HOME);
        return;
      }
      if (isSignInPage(pathname)) {
        update({ mode: "wait", target: null, next: null });
        return;
      }
      // Not one of the guide's pages: still on the way there, or the person went somewhere else.
      update(HOME);
      if (run.arrived ? settled : now - since > ARRIVE_MS) stop();
    };

    tick();
    const timer = setInterval(tick, 200);
    window.addEventListener("scroll", tick, { passive: true, capture: true });
    window.addEventListener("resize", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", tick, { capture: true });
      window.removeEventListener("resize", tick);
    };
  }, [run, leaving, pathname, onLeft, arrive, goTo, stop]);

  // Pressing the target itself is as good as "Next"; when it opens a dialog, Rumi is done.
  useEffect(() => {
    if (leaving || !step?.onClick) return;
    const onClick = (event: MouseEvent) => {
      const hit = (event.target as Element | null)?.closest?.(`[data-rumi="${step.anchor}"]`);
      if (!hit) return;
      if (step.onClick === "end") stop();
      else
        setTimeout(
          () => anchorElement(steps[run.step + 1]!.anchor) && goTo(run.step + 1),
          350,
        );
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [leaving, step, steps, run.step, goTo, stop]);

  // Rumi steps aside while the person types in a field that Rumi or the bubble covers, or picks from an open list.
  useEffect(() => {
    if (view.mode !== "point") return;
    let timer: ReturnType<typeof setTimeout>;
    const onFocusIn = (event: FocusEvent) => {
      clearTimeout(timer);
      const field = event.target as HTMLElement;
      if (field.closest?.('[role="listbox"]')) {
        setTucked(true);
        return;
      }
      if (!field.matches?.("input, textarea, select") || bubbleRef.current?.contains(field)) {
        setTucked(false);
        return;
      }
      const box = field.getBoundingClientRect();
      const covered = [bubbleRef.current, rumiRef.current].some(
        (part) => part && overlaps(part.getBoundingClientRect(), box),
      );
      setTucked(covered || window.innerWidth < 640);
    };
    const onFocusOut = () => {
      timer = setTimeout(() => {
        if (tucked) showAgainRef.current();
        setTucked(false);
      }, 400);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, [view.mode, tucked]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (!openDialog()) stop();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [stop]);

  // On the sign-in pages the bubble leaves by itself, or at once when the person starts typing.
  useEffect(() => {
    if (view.mode !== "wait") return;
    const hush = () => setQuiet(true);
    const timer = setTimeout(hush, WAIT_BUBBLE_MS);
    const onFocusIn = (event: FocusEvent) =>
      (event.target as HTMLElement).matches?.("input") && hush();
    document.addEventListener("focusin", onFocusIn);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", onFocusIn);
      setQuiet(false);
    };
  }, [view.mode]);

  const { target, next } = view;
  const aside =
    leaving ||
    (tucked && view.mode === "point") ||
    (view.mode === "away" && Boolean(step?.reading));
  const mode: Mode = aside ? "home" : view.mode;
  const talking = mode !== "home" && mode !== "walk" && !(mode === "wait" && quiet);

  useEffect(() => {
    if (!talking) return;
    setBubbleHeight(bubbleRef.current?.offsetHeight ?? 150);
    // Keyboard and screen reader users land on the button unless they are in the middle of something.
    if (mode === "point" && document.activeElement === document.body)
      primaryRef.current?.focus({ preventScroll: true });
  }, [talking, mode, run.step, next, screen.width]);

  if (!screen.width) return null;
  const { width, height } = screen;
  const small = width < 640;
  const inPlace = target && (mode === "walk" || mode === "point");
  const spot = inPlace ? placeRumi(target, width) : null;
  const margin = small ? 12 : 20;
  // In the corner Rumi is the size of the button that opens the chat.
  const rumi = spot ?? {
    left: width - RUMI - margin,
    top: height - RUMI - margin,
    angle: 0,
    mirror: false,
  };
  const scale = spot ? 1 : talking ? 0.75 : small ? 48 / RUMI : 64 / RUMI;

  const bubbleWidth = Math.min(300, width - 24);
  const above = (spot ? rumi.top : height - margin - RUMI * scale) - bubbleHeight - 10;
  const under = target ? target.top + target.height + 18 : 0;
  const bubbleTop = Math.max(
    8,
    Math.min(above >= 8 || !spot ? above : under, height - bubbleHeight - 8),
  );
  const bubbleLeft = Math.max(
    12,
    Math.min(rumi.left + RUMI / 2 - bubbleWidth / 2, width - bubbleWidth - 12),
  );

  const total = numberedSteps(steps).length;
  const heading =
    mode === "wait" || mode === "lost" || !step
      ? t(`title.${run.guide}`)
      : step.result
        ? t("finished")
        : t("stepOf", { step: numberedSteps(steps.slice(0, run.step + 1)).length, total });
  const words =
    mode === "wait"
      ? t("waiting")
      : mode === "lost"
        ? t("lost")
        : step
          ? t(`steps.${step.anchor}.say`)
          : "";
  const legalNext = mode === "point" && step?.result && run.guide === "rent_room";

  return (
    <div
      data-rumi-layer
      className={cn(
        "pointer-events-none fixed inset-0 print:hidden",
        step?.dialog && inPlace ? "z-[60]" : "z-[45]",
      )}
    >
      <div
        aria-hidden
        className="rumi-guide-ring"
        style={
          target && inPlace
            ? {
                left: target.left - 7,
                top: target.top - 7,
                width: target.width + 14,
                height: target.height + 14,
                opacity: mode === "point" ? 1 : 0,
              }
            : { opacity: 0 }
        }
      />
      <div
        ref={rumiRef}
        aria-hidden
        className={cn(
          "rumi-guide",
          (mode === "walk" || leaving) && "is-walking",
          mode === "point" && "is-pointing",
          mode === "home" && !leaving && "is-moving",
          rumi.mirror && "is-mirrored",
        )}
        style={{
          transform: `translate(${rumi.left}px, ${rumi.top}px) scale(${scale})`,
          ["--rumi-arm" as string]: `${rumi.angle}deg`,
        }}
      >
        <div className="rumi-guide-body">
          <div className="rumi-guide-flip">
            {/* eslint-disable @next/next/no-img-element -- small local layers, moved by CSS */}
            <img className="rumi-idle" src="/assistant/Rumi/rumi.webp" alt="" />
            <img
              className="rumi-pose rumi-arm"
              src="/assistant/Rumi/rumi-arm-back.webp"
              alt=""
            />
            <img className="rumi-pose" src="/assistant/Rumi/rumi-body.webp" alt="" />
            <img className="rumi-pose rumi-arm" src="/assistant/Rumi/rumi-arm.webp" alt="" />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      </div>
      <div
        ref={bubbleRef}
        role="group"
        aria-label={t("aria")}
        className={cn(
          "absolute rounded-2xl bg-white p-4 text-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.45),0_0_0_1px_rgba(15,23,42,0.08)] transition-opacity duration-200",
          talking ? "pointer-events-auto opacity-100" : "invisible opacity-0",
        )}
        style={{ left: bubbleLeft, top: bubbleTop, width: bubbleWidth }}
      >
        <div aria-live="polite">
          {talking ? (
            <>
              <p className="text-sm font-bold text-[#b85e15]">{heading}</p>
              <p
                className={cn(
                  "mt-1",
                  isOwnerGuide(run.guide) ? "text-[17px] leading-7" : "text-[15px] leading-6",
                )}
              >
                {words}
              </p>
            </>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {mode === "away" ? (
            <button
              type="button"
              onClick={() => showAgainRef.current()}
              className={cn(BUTTON, "bg-[#123b70] text-white hover:bg-[#0d2f5b]")}
            >
              {t("showAgain")}
            </button>
          ) : mode === "point" && next !== null ? (
            <button
              ref={primaryRef}
              type="button"
              onClick={() => goTo(next)}
              className={cn(BUTTON, "bg-[#123b70] text-white hover:bg-[#0d2f5b]")}
            >
              {t("next")}
            </button>
          ) : legalNext ? (
            <button
              ref={primaryRef}
              type="button"
              onClick={() => {
                start("legal_info", {});
                router.push(guideHref("legal_info", {}));
              }}
              className={cn(BUTTON, "bg-[#123b70] text-white hover:bg-[#0d2f5b]")}
            >
              {t("nextLegal")}
            </button>
          ) : null}
          <button
            ref={mode === "point" && next === null && !legalNext ? primaryRef : undefined}
            type="button"
            onClick={stop}
            className={cn(
              BUTTON,
              "border border-slate-300 bg-white text-[#123b70] hover:bg-slate-50",
            )}
          >
            {t(mode === "wait" ? "noNeed" : "understood")}
          </button>
        </div>
      </div>
    </div>
  );
}
