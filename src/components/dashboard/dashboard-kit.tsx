"use client";

import { ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/* ── PageHeading ── */

/**
 * "Sắp hết hạn" window for contract-expiry surfaces: end_date within
 * [today, today + 30] inclusive, Asia/Ho_Chi_Minh (PO-01 of
 * docs/PROPOSALS/2026-11-30_HEYROOM_DASHBOARD_MISSING_FEATURES_PLAN.md).
 */
export const CONTRACT_EXPIRY_WINDOW_DAYS = 30;

/** VN-daypart key: morning (<11) / afternoon (<18) / evening. */
export function vnDaypart(): "morning" | "afternoon" | "evening" {
  const vnHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  );
  return vnHour < 11 ? "morning" : vnHour < 18 ? "afternoon" : "evening";
}

/** Display name for greetings: full name, falling back to the email local-part. */
export function displayNameOf(fullName: string | null | undefined, email?: string | null) {
  const name = fullName?.trim();
  if (name) return name;
  return email?.split("@")[0] ?? "";
}

/** "Chủ nhật, 29/11/2026" style date line for the page heading. */
export function vnDateLine(locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}

export function PageHeading({
  title,
  subtitle,
  eyebrowDate,
  subtitleClassName,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  eyebrowDate?: ReactNode;
  subtitleClassName?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        {eyebrowDate ? (
          <p className="text-xs font-medium text-slate-500">{eyebrowDate}</p>
        ) : null}
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 md:text-[28px]">
          {title}
        </h1>
        {subtitle ? (
          <p className={cn("mt-1 text-sm text-slate-500", subtitleClassName)}>{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/* ── KpiCard ── */

export type KpiTone =
  | "blue"
  | "cyan"
  | "green"
  | "amber"
  | "red"
  | "violet"
  | "slate"
  | "teal";

const ICON_SOLID: Record<KpiTone, string> = {
  blue: "bg-blue-600",
  cyan: "bg-cyan-600",
  green: "bg-emerald-600",
  amber: "bg-amber-500",
  red: "bg-red-500",
  violet: "bg-violet-600",
  slate: "bg-slate-600",
  teal: "bg-teal-600",
};

const ICON_SOFT: Record<KpiTone, string> = {
  blue: "bg-blue-50 text-blue-600",
  cyan: "bg-cyan-50 text-cyan-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  violet: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
  teal: "bg-teal-50 text-teal-600",
};

const BAR_TONE: Record<KpiTone, string> = {
  blue: "bg-blue-600",
  cyan: "bg-cyan-500",
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  violet: "bg-violet-600",
  slate: "bg-slate-500",
  teal: "bg-teal-500",
};

const SUB_TONE = {
  muted: "text-slate-500",
  warning: "text-amber-600",
  danger: "text-red-600",
  success: "text-emerald-600",
} as const;

export const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]";

export function KpiCard({
  label,
  value,
  sub,
  subTone = "muted",
  icon: Icon,
  iconTone,
  variant = "solid",
  href,
  progress,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  subTone?: keyof typeof SUB_TONE;
  icon: LucideIcon;
  iconTone: KpiTone;
  variant?: "solid" | "soft";
  href?: string;
  progress?: number;
}) {
  const body =
    variant === "solid" ? (
      <div className="flex items-center gap-4 p-5">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl text-white",
            ICON_SOLID[iconTone],
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">{value}</p>
          {sub ? (
            <p className={cn("mt-0.5 truncate text-xs", SUB_TONE[subTone])}>{sub}</p>
          ) : null}
        </div>
      </div>
    ) : (
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full",
              ICON_SOFT[iconTone],
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-1 text-[28px] leading-8 font-bold tracking-tight text-slate-900">
          {value}
        </p>
        {sub ? <p className={cn("mt-1 text-xs", SUB_TONE[subTone])}>{sub}</p> : null}
        {progress != null ? (
          <div className="mt-3 h-1.5 rounded-full bg-slate-100">
            <div
              className={cn("h-1.5 rounded-full", BAR_TONE[iconTone])}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        ) : null}
      </div>
    );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cardClass,
          "block transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#2563eb]/40",
        )}
      >
        {body}
      </Link>
    );
  }
  return <div className={cardClass}>{body}</div>;
}

/* ── Panel ── */

export function Panel({
  title,
  icon: Icon,
  subtitle,
  href,
  hrefLabel,
  children,
  bodyClassName,
}: {
  title: ReactNode;
  icon?: LucideIcon;
  subtitle?: ReactNode;
  href?: string;
  hrefLabel?: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <section className={cn(cardClass, "overflow-hidden")}>
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          {Icon ? (
            <Icon className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
          ) : null}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
          </div>
        </div>
        {href ? (
          <Link
            href={href}
            aria-label={hrefLabel}
            className="shrink-0 rounded-md p-1 text-slate-400 transition-colors outline-none hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
          >
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/* ── BarList ── */

export function BarList({
  items,
  tone = "blue",
}: {
  items: { label: string; value: number; display: string; href?: string }[];
  tone?: KpiTone;
}) {
  return (
    <ul className="divide-y divide-slate-50">
      {items.map((item) => {
        const inner = (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-sm font-medium text-slate-700">{item.label}</span>
              <span className="shrink-0 text-sm font-semibold text-slate-900">
                {item.display}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
              <div
                className={cn("h-1.5 rounded-full", BAR_TONE[tone])}
                style={{ width: `${Math.min(100, Math.max(0, item.value))}%` }}
              />
            </div>
          </>
        );
        return (
          <li key={item.label} className="px-5 py-3">
            {item.href ? (
              <Link
                href={item.href}
                className="-mx-2 block rounded-lg px-2 py-1 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
              >
                {inner}
              </Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ── StatusPill ── */

const PILL_TONE = {
  success: "bg-emerald-50 text-emerald-700",
  info: "bg-blue-50 text-blue-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  muted: "bg-slate-100 text-slate-600",
} as const;

const PILL_DOT = {
  success: "bg-emerald-500",
  info: "bg-blue-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  muted: "bg-slate-400",
} as const;

export function StatusPill({
  tone = "muted",
  children,
}: {
  tone?: keyof typeof PILL_TONE;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
        PILL_TONE[tone],
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", PILL_DOT[tone])} />
      {children}
    </span>
  );
}

/* ── ListRow ── */

export function ListRow({
  title,
  sub,
  right,
  href,
}: {
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  href?: string;
}) {
  const inner = (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
        {sub ? <p className="mt-0.5 truncate text-xs text-slate-500">{sub}</p> : null}
      </div>
      {right ? <div className="shrink-0 text-right">{right}</div> : null}
    </div>
  );
  if (href) {
    return (
      <Link
        href={href}
        className="-mx-2 block rounded-lg px-2 py-1 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
      >
        {inner}
      </Link>
    );
  }
  return inner;
}
