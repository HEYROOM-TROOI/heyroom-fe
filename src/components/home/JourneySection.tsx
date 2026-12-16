"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const AUDIENCES = [
  { key: "renter", href: "/find-room" },
  { key: "owner", href: "/owner-application" },
] as const;
const STEPS = [1, 2, 3, 4] as const;

/** What each side does on HeyRoom, step by step, next to the real screen for that step. */
export function JourneySection() {
  const t = useTranslations("public.homeJourney");
  const reduced = useReducedMotion();
  const [audience, setAudience] = useState<(typeof AUDIENCES)[number]>(AUDIENCES[0]);
  const [step, setStep] = useState<(typeof STEPS)[number]>(1);
  const { key, href } = audience;
  const shot = `${key}-${step}`;

  return (
    <section
      id="dich-vu"
      aria-labelledby="home-journey-heading"
      className="scroll-mt-40 bg-[#f5f8fc]"
    >
      <span id="gioi-thieu" className="relative -top-40 block h-0" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="home-journey-heading"
              className="text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl"
            >
              {t("title")}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
              {t("description")}
            </p>
          </div>
          <div
            role="group"
            aria-label={t("audienceAria")}
            className="inline-flex shrink-0 self-start rounded-full bg-[#dfe9f5] p-1 lg:self-auto"
          >
            {AUDIENCES.map((item) => {
              const active = item.key === key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAudience(item);
                    setStep(1);
                  }}
                  className={cn(
                    "relative h-11 rounded-full px-6 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
                    active ? "text-white" : "text-[#123b70] hover:text-[#0b2545]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="journey-audience"
                      className="absolute inset-0 rounded-full bg-[#123b70]"
                      transition={
                        reduced ? { duration: 0 } : { duration: 0.25, ease: "easeOut" }
                      }
                    />
                  )}
                  <span className="relative">{t(`${item.key}.tab`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-12">
          <div>
            <ol>
              {STEPS.map((number) => {
                const active = number === step;
                return (
                  <li key={number} className="relative pb-2 last:pb-0">
                    {number < STEPS.length && (
                      <span
                        aria-hidden="true"
                        className="absolute top-12 bottom-0 left-[1.85rem] w-px bg-[#c6d6e8]"
                      />
                    )}
                    <button
                      type="button"
                      aria-current={active ? "step" : undefined}
                      onClick={() => setStep(number)}
                      className={cn(
                        "flex w-full gap-4 rounded-2xl p-3 text-left transition-[background-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
                        active
                          ? "bg-white shadow-[0_14px_34px_-24px_rgba(18,59,112,0.55)]"
                          : "hover:bg-white/60",
                      )}
                    >
                      <span
                        className={cn(
                          "relative grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors",
                          active
                            ? "bg-[#e88022] text-[#1d0f02]"
                            : "bg-white text-[#123b70] ring-1 ring-[#c6d6e8]",
                        )}
                      >
                        {number}
                      </span>
                      <span className="min-w-0 pt-1">
                        <span className="block text-lg leading-7 font-semibold text-slate-950">
                          {t(`${key}.step${number}Title`)}
                        </span>
                        <span className="mt-0.5 block text-sm leading-6 text-slate-600">
                          {t(`${key}.step${number}Text`)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <Link
              href={href}
              className="group mt-6 ml-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#123b70] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              {t(`${key}.cta`)}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="rounded-3xl bg-[linear-gradient(140deg,#123b70_0%,#0b2545_100%)] p-3 max-lg:order-first sm:p-6">
            <div className="relative aspect-[1280/820] overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.65)]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={shot}
                  className="absolute inset-0"
                  initial={reduced ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <Image
                    src={`/landing/journey/${shot}.webp`}
                    alt={t("screenAlt", { step: t(`${key}.step${step}Title`) })}
                    fill
                    sizes="(min-width: 1024px) 720px, 100vw"
                    className="object-cover object-top"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
