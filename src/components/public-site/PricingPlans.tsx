"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Minus, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores/auth.store";
import { CORE_FEATURES } from "@/lib/pricing";

export interface PricingPlan {
  code: string;
  name: string;
  description: string | null;
  tagline?: string | null;
  badge?: string | null;
  is_featured?: boolean;
  cta_label?: string | null;
  room_limit: number;
  monthly_price: number;
  features: string[];
  prices?: Array<{ period_months: number; amount: number; discount?: number }>;
}

/** Same rule as the backend (planAmount): monthly × months × (1 − discount), rounded to 1.000 ₫. */
const round = (value: number) => Math.round(value / 1000) * 1000;

/** Period toggle, room calculator, plan cards and the comparison table of the public pricing page. */
export function PricingPlans({ plans }: { plans: PricingPlan[] }) {
  const t = useTranslations("public.pricing");
  const fmt = useFormat();
  const user = useAuthStore((state) => state.user);
  const isOwner = user?.roles?.includes("owner") ?? false;
  const periods = useMemo(() => {
    const found = plans.find((plan) => plan.prices?.length)?.prices ?? [
      { period_months: 1, amount: 0, discount: 0 },
    ];
    return found.map((price) => ({
      months: price.period_months,
      discount: price.discount ?? 0,
    }));
  }, [plans]);
  const [months, setMonths] = useState(() => periods[periods.length - 1]?.months ?? 1);
  const [rooms, setRooms] = useState(12);
  const maxRooms = Math.max(...plans.map((plan) => plan.room_limit), 50);
  const recommended =
    plans.find((plan) => plan.room_limit >= rooms) ?? plans[plans.length - 1];
  const discount = periods.find((period) => period.months === months)?.discount ?? 0;
  const maxDiscount = Math.max(...periods.map((period) => period.discount));
  const priceOf = (plan: PricingPlan) => {
    const total =
      plan.prices?.find((price) => price.period_months === months)?.amount ??
      round(plan.monthly_price * months * (1 - discount));
    return {
      perMonth: round(plan.monthly_price * (1 - discount)),
      total,
      saved: plan.monthly_price * months - total,
    };
  };
  const ctaHref = (plan: PricingPlan) =>
    isOwner ? "/subscription" : `/owner-application?plan=${plan.code}&period=${months}`;

  return (
    <>
      <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-6">
        <div
          role="radiogroup"
          aria-label={t("periodLabel")}
          className="inline-flex rounded-full border border-[#e1dbd0] bg-white p-1 shadow-sm"
        >
          {periods.map((period) => (
            <button
              key={period.months}
              type="button"
              role="radio"
              aria-checked={months === period.months}
              onClick={() => setMonths(period.months)}
              className={cn(
                "relative rounded-full px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors sm:px-5 sm:text-sm",
                months === period.months
                  ? "bg-[#123b70] text-white shadow"
                  : "text-slate-600 hover:text-[#123b70]",
              )}
            >
              {t("months", { count: period.months })}
              {period.discount > 0 && (
                <span
                  className={cn(
                    "ml-1.5 rounded-full px-1.5 py-0.5 text-[11px]",
                    months === period.months
                      ? "bg-white/20 text-white"
                      : "bg-emerald-100 text-emerald-700",
                  )}
                >
                  −{Math.round(period.discount * 100)}%
                </span>
              )}
            </button>
          ))}
        </div>
        {maxDiscount > 0 && (
          <p className="-mt-3 text-xs text-slate-500">
            {t("periodHint", { percent: Math.round(maxDiscount * 100) })}
          </p>
        )}

        <div className="w-full rounded-2xl border border-[#e8e2d8] bg-white/80 p-5 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="pricing-rooms" className="text-sm font-semibold text-[#152b43]">
              {t("calculatorLabel")}
            </label>
            <p className="text-sm text-slate-600">
              <strong className="text-2xl font-bold text-[#123b70]">{rooms}</strong>{" "}
              {t("roomsUnit")}
              {recommended && <> → {t("calculatorResult", { plan: recommended.name })}</>}
            </p>
          </div>
          <input
            id="pricing-rooms"
            type="range"
            min={1}
            max={maxRooms}
            value={rooms}
            onChange={(event) => setRooms(Number(event.target.value))}
            style={{
              background: `linear-gradient(to right, #f08a24 ${(rooms / maxRooms) * 100}%, #e8e2d8 ${(rooms / maxRooms) * 100}%)`,
            }}
            className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#f08a24] [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#f08a24] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
            <span>1</span>
            <span>{maxRooms}</span>
          </div>
          {rooms > (plans[plans.length - 1]?.room_limit ?? 0) && (
            <p className="mt-2 text-xs text-amber-700">{t("calculatorAbove")}</p>
          )}
        </div>
      </div>

      <div
        className={cn(
          "mx-auto mt-10 grid max-w-7xl gap-5 sm:grid-cols-2",
          plans.length >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3",
        )}
      >
        {plans.map((plan, index) => {
          const price = priceOf(plan);
          const fit = recommended?.code === plan.code;
          const featured = Boolean(plan.is_featured);
          return (
            <article
              key={plan.code}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-white p-6 transition-shadow",
                featured
                  ? "border-[#123b70] shadow-[0_24px_60px_-30px_rgba(18,59,112,0.55)] xl:-mt-3 xl:pb-9"
                  : "border-[#e8e2d8] shadow-sm hover:shadow-md",
                fit && !featured && "ring-2 ring-[#f08a24]/60",
              )}
            >
              {(plan.badge || fit) && (
                <div className="absolute -top-3 left-6 flex gap-2">
                  {plan.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#123b70] px-3 py-1 text-xs font-semibold text-white">
                      <Sparkles className="size-3.5" aria-hidden />
                      {plan.badge}
                    </span>
                  )}
                  {fit && (
                    <span className="rounded-full bg-[#f08a24] px-3 py-1 text-xs font-semibold text-white">
                      {t("fitBadge", { rooms })}
                    </span>
                  )}
                </div>
              )}
              <h3 className="mt-2 text-lg font-semibold text-[#152b43]">{plan.name}</h3>
              {plan.tagline && (
                <p className="mt-1 min-h-10 text-sm leading-5 text-slate-500">
                  {plan.tagline}
                </p>
              )}
              <div className="mt-5 min-h-[116px]">
                {plan.monthly_price === 0 ? (
                  <p className="text-4xl font-bold tracking-tight text-[#152b43]">
                    {t("free")}
                  </p>
                ) : (
                  <>
                    <p className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-bold tracking-tight text-[#152b43]">
                        {fmt.number(price.perMonth)}
                      </span>
                      <span className="text-sm font-medium text-slate-500">
                        {t("perMonth")}
                      </span>
                    </p>
                    {discount > 0 && (
                      <p className="mt-1 text-xs text-slate-400 line-through">
                        {fmt.vnd(plan.monthly_price)}
                        {t("perMonthShort")}
                      </p>
                    )}
                  </>
                )}
                <p className="mt-2 min-h-8 text-xs leading-4 text-slate-500">
                  {plan.monthly_price === 0
                    ? t("freeNote")
                    : t("billedAs", { total: fmt.vnd(price.total), months })}
                  {price.saved > 0 && (
                    <span className="ml-1 font-semibold text-emerald-700">
                      {t("saved", { amount: fmt.vnd(price.saved) })}
                    </span>
                  )}
                </p>
              </div>
              <div className="mt-5 rounded-2xl bg-[#f5f1e9] px-4 py-3">
                <p className="text-2xl font-bold text-[#123b70]">
                  {t("rooms", { count: plan.room_limit })}
                </p>
                <p className="text-xs text-slate-500">{t("roomsHint")}</p>
              </div>
              <Link
                href={ctaHref(plan)}
                className={cn(
                  "mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
                  featured
                    ? "bg-[#123b70] text-white hover:bg-[#0d2f5b]"
                    : "border border-[#c7c1b7] text-[#152b43] hover:border-[#123b70] hover:bg-[#f5f1e9]",
                )}
              >
                {isOwner
                  ? t("ctaOwner")
                  : plan.cta_label || (plan.monthly_price === 0 ? t("ctaFree") : t("ctaPaid"))}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <ul className="mt-6 space-y-2.5 border-t border-[#efe9df] pt-5 text-sm">
                {index > 0 && (
                  <li className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    {t("everythingIn", { plan: plans[index - 1]!.name })}
                  </li>
                )}
                {plan.features
                  .filter((feature) => !/^mọi tính năng|^everything in/i.test(feature.trim()))
                  .map((feature) => (
                    <li key={feature} className="flex gap-2.5 text-slate-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                      <span>{feature}</span>
                    </li>
                  ))}
              </ul>
            </article>
          );
        })}
      </div>

      <section
        aria-labelledby="pricing-compare"
        className="mx-auto mt-20 hidden max-w-7xl md:block"
      >
        <h2
          id="pricing-compare"
          className="text-center text-2xl font-semibold tracking-tight text-[#152b43] sm:text-3xl"
        >
          {t("compareTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-slate-600">
          {t("compareSubtitle")}
        </p>
        <div className="mt-8 overflow-hidden rounded-3xl border border-[#e8e2d8] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#efe9df] bg-[#faf8f4]">
                <th
                  scope="col"
                  className="w-1/4 px-6 py-4 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase"
                >
                  {t("compareFeature")}
                </th>
                {plans.map((plan) => (
                  <th
                    key={plan.code}
                    scope="col"
                    className={cn(
                      "px-4 py-4 text-center",
                      plan.is_featured && "bg-[#123b70]/5",
                    )}
                  >
                    <span className="block font-semibold text-[#152b43]">{plan.name}</span>
                    {plan.badge && (
                      <span className="mt-0.5 block text-[11px] font-medium text-[#a75211]">
                        {plan.badge}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1ece4]">
              <CompareRow
                label={t("compareRooms")}
                plans={plans}
                render={(plan) => (
                  <strong className="text-[#123b70]">{fmt.number(plan.room_limit)}</strong>
                )}
              />
              <CompareRow
                label={t("comparePrice", { months })}
                plans={plans}
                render={(plan) =>
                  plan.monthly_price === 0 ? t("free") : `${fmt.vnd(priceOf(plan).perMonth)}`
                }
              />
              <CompareRow
                label={t("compareTotal", { months })}
                plans={plans}
                render={(plan) =>
                  plan.monthly_price === 0 ? "0 ₫" : fmt.vnd(priceOf(plan).total)
                }
              />
              <tr className="bg-[#faf8f4]">
                <th
                  colSpan={plans.length + 1}
                  scope="colgroup"
                  className="px-6 py-2.5 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase"
                >
                  {t("compareCore")}
                </th>
              </tr>
              {CORE_FEATURES.map((key) => (
                <CompareRow
                  key={key}
                  label={t(`core.${key}.title`)}
                  plans={plans}
                  render={() => (
                    <Check
                      className="mx-auto size-5 text-emerald-600"
                      aria-label={t("included")}
                    />
                  )}
                />
              ))}
              <tr className="bg-[#faf8f4]">
                <th
                  colSpan={plans.length + 1}
                  scope="colgroup"
                  className="px-6 py-2.5 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase"
                >
                  {t("compareExtras")}
                </th>
              </tr>
              {extrasOf(plans).map((feature) => (
                <CompareRow
                  key={feature}
                  label={feature}
                  plans={plans}
                  render={(plan) =>
                    includesExtra(plans, plan, feature) ? (
                      <Check
                        className="mx-auto size-5 text-emerald-600"
                        aria-label={t("included")}
                      />
                    ) : (
                      <Minus
                        className="mx-auto size-4 text-slate-300"
                        aria-label={t("notIncluded")}
                      />
                    )
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

const isInherit = (feature: string) => /^mọi tính năng|^everything in/i.test(feature.trim());
/** What paid plans add on top of the entry plan, in catalogue order (the entry plan's lines are the core features). */
function extrasOf(plans: PricingPlan[]): string[] {
  const base = new Set(plans[0]?.features ?? []);
  return [
    ...new Set(
      plans
        .slice(1)
        .flatMap((plan) =>
          plan.features.filter((feature) => !isInherit(feature) && !base.has(feature)),
        ),
    ),
  ];
}
/** A plan includes its own extras and those of the plans before it (the "everything in" ladder). */
function includesExtra(plans: PricingPlan[], plan: PricingPlan, feature: string): boolean {
  const index = plans.indexOf(plan);
  return plans.slice(0, index + 1).some((item) => item.features.includes(feature));
}

function CompareRow({
  label,
  plans,
  render,
}: {
  label: string;
  plans: PricingPlan[];
  render: (plan: PricingPlan) => ReactNode;
}) {
  return (
    <tr>
      <th scope="row" className="px-6 py-3.5 text-left font-medium text-slate-700">
        {label}
      </th>
      {plans.map((plan) => (
        <td
          key={plan.code}
          className={cn(
            "px-4 py-3.5 text-center text-slate-700",
            plan.is_featured && "bg-[#123b70]/5",
          )}
        >
          {render(plan)}
        </td>
      ))}
    </tr>
  );
}
