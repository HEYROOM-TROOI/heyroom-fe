"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronLeft, ChevronRight, Copy, TicketPercent } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PublicPromotions, PublicVoucher } from "@/lib/api/promotions";
import { useFormat } from "@/lib/i18n/use-format";
import { pickLocalized } from "@/lib/site-settings/render-template";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { BannerGrid } from "./BannerGrid";

/** Native scroll-snap row; the arrows only help mouse users, touch and keyboard scroll it directly. */
function Row({
  label,
  children,
  count,
}: {
  label: string;
  children: ReactNode;
  count: number;
}) {
  const t = useTranslations("public.promotions");
  const move = (event: MouseEvent<HTMLButtonElement>) => {
    const list = event.currentTarget.parentElement?.querySelector("ul");
    const direction = Number(event.currentTarget.dataset.direction);
    list?.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul
        aria-label={label}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-4 overflow-x-auto px-5 py-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {count > 3 &&
        ([-1, 1] as const).map((direction) => (
          <button
            key={direction}
            type="button"
            aria-label={direction === 1 ? t("next") : t("previous")}
            data-direction={direction}
            onClick={move}
            className={cn(
              "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-[#123b70] shadow-lg transition-colors hover:bg-[#eef4fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] lg:grid",
              direction === 1 ? "-right-5" : "-left-5",
            )}
          >
            {direction === 1 ? (
              <ChevronRight className="size-5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="size-5" aria-hidden="true" />
            )}
          </button>
        ))}
    </div>
  );
}

function VoucherTicket({ voucher }: { voucher: PublicVoucher }) {
  const t = useTranslations("public.promotions");
  const fmt = useFormat();
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const title = pickLocalized(
    { vi: voucher.title_vi, en: voucher.title_en ?? voucher.title_vi },
    locale,
  );
  const description = pickLocalized(
    { vi: voucher.description_vi, en: voucher.description_en ?? voucher.description_vi },
    locale,
  );
  const terms = [
    voucher.max_discount && voucher.discount_type === "PERCENT"
      ? t("maxDiscount", { amount: fmt.vnd(voucher.max_discount) })
      : null,
    voucher.min_amount > 0 ? t("minAmount", { amount: fmt.vnd(voucher.min_amount) }) : null,
    voucher.period_months.length
      ? t("periods", { months: voucher.period_months.join(", ") })
      : null,
    voucher.purpose !== "ALL" ? t(`purpose.${voucher.purpose}`) : null,
    voucher.ends_at ? t("until", { date: fmt.date(voucher.ends_at) }) : null,
  ].filter(Boolean);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(voucher.code);
      setCopied(true);
      toast.success(t("copied", { code: voucher.code }));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  return (
    <li className="w-[92%] shrink-0 snap-start sm:w-[25rem] lg:w-[calc((100%-2rem)/3)]">
      {/* The notches are cut with a mask so the ticket works on any background. */}
      <article className="flex h-full drop-shadow-[0_2px_5px_rgba(18,59,112,0.13)]">
        <div className="flex w-full overflow-hidden rounded-2xl bg-white [mask:radial-gradient(9px_at_6.5rem_0,#0000_98%,#000)_top/100%_51%_no-repeat,radial-gradient(9px_at_6.5rem_100%,#0000_98%,#000)_bottom/100%_51%_no-repeat]">
          <div className="flex w-26 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed border-[#e88022]/50 bg-[#fff3e3] px-2 text-center text-[#8a3f06]">
            <TicketPercent className="size-5" aria-hidden="true" />
            <span className="text-2xl leading-none font-bold tracking-tight">
              {voucher.discount_type === "PERCENT"
                ? `${voucher.discount_value}%`
                : t("thousand", { count: Math.round(voucher.discount_value / 1000) })}
            </span>
            <span className="text-xs font-medium">{t("off")}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col p-4">
            <h4 className="line-clamp-2 font-semibold text-slate-900">{title}</h4>
            {description && (
              <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-slate-600">
                {description}
              </p>
            )}
            {terms.length > 0 && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
                {terms.join(" · ")}
              </p>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1 gap-y-2 pt-3">
              <button
                type="button"
                onClick={copy}
                aria-label={t("copyAria", { code: voucher.code })}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 font-mono text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                <span className="break-all">{voucher.code}</span>
                {copied ? (
                  <Check className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>
              <Link
                href={`${voucher.purpose === "RENEWAL" ? "/subscription" : "/owner-application"}?voucher=${voucher.code}`}
                className="shrink-0 rounded-full px-2 py-1.5 text-sm font-semibold text-[#123b70] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                {t("use")}
              </Link>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

export function PromotionsSection({ banners, vouchers }: PublicPromotions) {
  const t = useTranslations("public.promotions");
  if (banners.length === 0 && vouchers.length === 0) return null;

  return (
    <section
      id="uu-dai"
      aria-labelledby="home-promotions-heading"
      className="scroll-mt-40 bg-[#f5f8fc]"
    >
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <h2
          id="home-promotions-heading"
          className="text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl"
        >
          {t("title")}
        </h2>
        {banners.length > 0 && <BannerGrid banners={banners} className="mt-6" />}
        {vouchers.length > 0 && (
          <div className="mt-10">
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-slate-950 sm:text-2xl">
              {t("vouchersTitle")}
            </h3>
            <p className="mt-1 mb-3 text-sm leading-6 text-slate-600">{t("vouchersHint")}</p>
            <Row label={t("vouchersTitle")} count={vouchers.length}>
              {vouchers.map((voucher) => (
                <VoucherTicket key={voucher.id} voucher={voucher} />
              ))}
            </Row>
          </div>
        )}
      </div>
    </section>
  );
}
