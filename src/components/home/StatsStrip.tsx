import { useLocale } from "next-intl";
import type { SeoFooterSettingsHomeStatsItem } from "@/api/models/seoFooterSettingsHomeStatsItem";
import { pickLocalized } from "@/lib/site-settings/render-template";

/** Headline figures; the numbers and words are edited at /homepage-content?tab=hero. */
export function StatsStrip({ stats }: { stats: SeoFooterSettingsHomeStatsItem[] }) {
  const locale = useLocale();
  if (stats.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/20 pt-7 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {stats.map((stat, index) => (
        <div key={index} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm leading-5 text-white/85 sm:text-[15px]">
            {pickLocalized(stat.label, locale) ?? pickLocalized(stat.label, "vi")}
          </dt>
          <dd className="text-3xl leading-tight font-semibold tracking-[-0.03em] tabular-nums sm:text-[2.6rem]">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
