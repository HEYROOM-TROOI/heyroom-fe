"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, Droplets, RefreshCw, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getTenantUsage, type TenantMeter, type TenantUsageRoom } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { cardClass } from "./dashboard-kit";

type Kind = "electricity" | "water";

/** Orange and blue stay apart for colour-blind readers too. */
const LOOK = {
  electricity: {
    icon: Zap,
    bar: "bg-[#d97706]",
    chip: "bg-amber-50 text-amber-600",
    last: "text-[#fbbf24]",
    /** Digits after the comma on the device's own display. */
    decimals: 1,
    unit: "kWh",
  },
  water: {
    icon: Droplets,
    bar: "bg-[#0284c7]",
    chip: "bg-sky-50 text-sky-600",
    last: "text-[#7dd3fc]",
    decimals: 3,
    unit: "m³",
  },
} as const;

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** The number window of a real meter: each wheel rolls when a new value arrives. */
function MeterWindow({
  value,
  decimals,
  lastClass,
  label,
}: {
  value: number | null;
  decimals: number;
  lastClass: string;
  label: string;
}) {
  const [whole = "", rest = ""] =
    value === null ? ["-----", ""] : value.toFixed(decimals).split(".");
  const wheels = [...whole.padStart(5, "0")].map((digit) => ({ digit, small: false }));
  const small = [...rest].map((digit) => ({ digit, small: true }));
  return (
    <div className="flex items-center rounded-lg bg-[#0f1b2e] p-1.5 shadow-[inset_0_2px_6px_rgba(0,0,0,.5)]">
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="flex gap-[3px]">
        {[...wheels, ...small].map((wheel, index) => (
          <span
            // Counted from the comma, so a wheel keeps its place when a digit is added in front.
            key={index - wheels.length}
            className={cn(
              "relative block h-9 w-6 overflow-hidden rounded-[3px] bg-white/10 text-center text-xl leading-9 font-semibold tabular-nums",
              wheel.small ? lastClass : "text-white",
              index === wheels.length && "ml-1",
            )}
          >
            {wheel.digit === "-" ? (
              <span className="text-white/40">–</span>
            ) : (
              <span
                className="absolute inset-x-0 top-0 transition-transform duration-700 ease-out motion-reduce:transition-none"
                style={{ transform: `translateY(-${Number(wheel.digit) * 10}%)` }}
              >
                {DIGITS.map((digit) => (
                  <span key={digit} className="block h-9">
                    {digit}
                  </span>
                ))}
              </span>
            )}
          </span>
        ))}
      </span>
    </div>
  );
}

/** One bar per day or month. Pointing at (or tapping) a bar reads it out in the line above. */
function UsageBars({
  bars,
  color,
  title,
}: {
  bars: { key: string; name: string; used: number | null; text: string }[];
  color: string;
  title: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const last = bars.length - 1;
  const active = picked ?? last;
  const top = Math.max(...bars.map((bar) => bar.used ?? 0), 0.001);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="text-slate-500">{title}</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {bars[active]!.name}: {bars[active]!.text}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="mt-2 flex h-20 border-b border-slate-200"
        onPointerLeave={(event) => event.pointerType === "mouse" && setPicked(null)}
      >
        {bars.map((bar, index) => (
          <span
            key={bar.key}
            onPointerEnter={() => setPicked(index)}
            onPointerDown={() => setPicked(index)}
            className="flex h-full flex-1 cursor-default items-end justify-center px-px"
          >
            <span
              className={cn(
                "w-full max-w-5 rounded-t-[4px] transition-opacity",
                color,
                index === active ? "opacity-100" : "opacity-40",
              )}
              style={{
                height: bar.used ? `${Math.max(4, (bar.used / top) * 100)}%` : "2px",
              }}
            />
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="mt-1 flex justify-between text-[11px] text-slate-500 tabular-nums"
      >
        {/* A few months each get their name under the bar; 14 days only the first and last. */}
        {(bars.length > 6 ? [bars[0]!, bars[last]!] : bars).map((bar) => (
          <span key={bar.key} className={cn(bars.length <= 6 && "flex-1 text-center")}>
            {bar.name}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.key}>
              <th scope="row">{bar.name}</th>
              <td>{bar.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MeterCard({
  kind,
  meter,
  perPerson,
  pricePerPerson,
  today,
}: {
  kind: Kind;
  meter: TenantMeter;
  perPerson: boolean;
  pricePerPerson: number | null;
  today: string;
}) {
  const t = useTranslations("dashboard.overview.tenantPanel.usage");
  const fmt = useFormat();
  const locale = useLocale();
  const look = LOOK[kind];
  const Icon = look.icon;
  const live = meter.source === "DEVICE";

  const number = (value: number, digits = 1) =>
    fmt.number(Math.round(value * 10 ** digits) / 10 ** digits);
  // A day of water is a few buckets: litres say more than 0.129 m³.
  const amount = (value: number | null, daily = false) =>
    value === null
      ? t("noNumber")
      : kind === "water" && daily
        ? t("litres", { value: number(value * 1000, 0) })
        : `${number(value)} ${look.unit}`;
  const monthName = (period: string) =>
    new Intl.DateTimeFormat(locale, {
      month: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${period}-01T00:00:00Z`));
  const dayName = (date: string) =>
    date === today
      ? t("today")
      : new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${date}T00:00:00Z`));

  const months = meter.months.filter((month) => month.used !== null);
  const bars = live
    ? meter.daily.map((day) => ({
        key: day.date,
        name: dayName(day.date),
        used: day.used,
        text: amount(day.used, true),
      }))
    : months.map((month) => ({
        key: month.period,
        name: monthName(month.period),
        used: month.used,
        text: amount(month.used),
      }));
  const decimals = live ? look.decimals : Number.isInteger(meter.meter_value ?? 0) ? 0 : 1;

  return (
    <section aria-label={t(kind)} className={cn(cardClass, "flex flex-col gap-4 p-5")}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-base font-semibold text-slate-900">
          <span
            aria-hidden="true"
            className={cn("flex size-9 items-center justify-center rounded-full", look.chip)}
          >
            <Icon className="size-[18px]" />
          </span>
          {t(kind)}
        </h2>
        {live ? (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              meter.online ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                meter.online
                  ? "animate-pulse bg-emerald-500 motion-reduce:animate-none"
                  : "bg-amber-500",
              )}
            />
            {meter.online ? t("live") : t("offline")}
          </span>
        ) : meter.period ? (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {t("recorded", { period: monthName(meter.period) })}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <MeterWindow
          value={meter.meter_value}
          decimals={decimals}
          lastClass={look.last}
          label={
            meter.meter_value === null
              ? t("empty")
              : t("meterAria", { value: `${number(meter.meter_value, 3)} ${look.unit}` })
          }
        />
        <span className="text-sm font-medium text-slate-500">{look.unit}</span>
      </div>

      {meter.source === "NONE" ? (
        <div className="mt-auto space-y-3">
          <p className="text-sm leading-6 text-slate-600">
            {perPerson
              ? t("perPerson", {
                  price: pricePerPerson === null ? "–" : fmt.vnd(pricePerPerson),
                })
              : t("empty")}
          </p>
          {perPerson ? null : (
            <Link
              href={workspaceHref("tenant", "/meter-readings")}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-[#2563eb] transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
            >
              <Camera aria-hidden="true" className="size-4" />
              {t("send")}
            </Link>
          )}
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs text-slate-500">
                {live || !meter.period
                  ? t("usedThisMonth")
                  : t("usedIn", { period: monthName(meter.period) })}
              </dt>
              <dd className="mt-0.5 text-lg font-bold text-slate-900">{amount(meter.used)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">
                {perPerson ? t("price") : t("estimate")}
              </dt>
              <dd
                className={cn(
                  "mt-0.5 font-bold text-slate-900",
                  perPerson ? "text-sm leading-7" : "text-lg",
                )}
              >
                {perPerson
                  ? t("perPersonShort", {
                      price: pricePerPerson === null ? "–" : fmt.vnd(pricePerPerson),
                    })
                  : meter.estimated_cost === null
                    ? t("noNumber")
                    : fmt.vnd(meter.estimated_cost)}
              </dd>
            </div>
          </dl>
          {bars.length > 1 ? (
            <UsageBars
              bars={bars}
              color={look.bar}
              title={live ? t("perDay") : t("perMonth")}
            />
          ) : null}
          {live ? (
            <p className="mt-auto text-xs text-slate-500">
              {!meter.online && meter.last_seen_at
                ? t("lastSeen", { time: fmt.dateTime(meter.last_seen_at) })
                : meter.power_w !== null
                  ? t("power", { watts: fmt.number(Math.round(meter.power_w)) })
                  : t("liveNote")}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}

export function useTenantUsage() {
  return useQuery({
    queryKey: ["dashboard", "tenant", "usage"],
    queryFn: getTenantUsage,
    staleTime: 10_000,
    // Devices report every few seconds; polling stops while the tab is in the background.
    refetchInterval: (current) =>
      current.state.data?.rooms.some((room: TenantUsageRoom) =>
        [room.electricity, room.water].some((meter) => meter.source === "DEVICE"),
      )
        ? 15_000
        : false,
  });
}

/** Electricity and water so far this month in VND; null unless a device measures every part that has a price. */
export function costSoFar(room: TenantUsageRoom | undefined): number | null {
  if (!room) return null;
  const meters =
    room.water_mode === "METER" ? [room.electricity, room.water] : [room.electricity];
  return meters.every((meter) => meter.source === "DEVICE" && meter.estimated_cost !== null)
    ? meters.reduce((sum, meter) => sum + meter.estimated_cost!, 0)
    : null;
}

/** Two grid cells, electricity and water, of the room the tenant picked. */
export function UtilityMeters({ roomId }: { roomId: string }) {
  const t = useTranslations("dashboard.overview.tenantPanel.usage");
  const query = useTenantUsage();
  const room = query.data?.rooms.find((item) => item.room_id === roomId);

  if (query.isLoading)
    return (
      <>
        {[0, 1].map((key) => (
          <div
            key={key}
            role="status"
            aria-label={t("loading")}
            className={cn(cardClass, "min-h-72 animate-pulse bg-slate-100")}
          />
        ))}
      </>
    );
  if (!room)
    return (
      <div
        className={cn(
          cardClass,
          "flex flex-col items-start justify-center gap-3 p-5 md:col-span-2",
        )}
      >
        <p className="text-sm text-slate-600">{t("error")}</p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-[#2563eb] outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          {t("retry")}
        </button>
      </div>
    );
  return (
    <>
      {(["electricity", "water"] as const).map((kind) => (
        <MeterCard
          key={`${room.room_id}-${kind}`}
          kind={kind}
          meter={room[kind]}
          perPerson={kind === "water" && room.water_mode === "PER_PERSON"}
          pricePerPerson={room.water_price_per_person}
          today={query.data!.as_of}
        />
      ))}
    </>
  );
}
