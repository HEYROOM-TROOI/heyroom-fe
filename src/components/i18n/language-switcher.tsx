"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_LABELS: Record<AppLocale, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

const LOCALE_CODES: Record<AppLocale, string> = {
  vi: "VI",
  en: "EN",
};

function LocaleFlag({ locale }: { locale: AppLocale }) {
  return (
    <svg
      viewBox="0 0 30 20"
      className="h-3 w-[18px] shrink-0 overflow-hidden rounded-[2px] shadow-sm"
      aria-hidden="true"
    >
      {locale === "vi" ? (
        <>
          <rect width="30" height="20" fill="#DA251D" />
          <polygon
            points="15,4 16.35,8.15 20.71,8.15 17.18,10.71 18.53,14.85 15,12.29 11.47,14.85 12.82,10.71 9.29,8.15 13.65,8.15"
            fill="#FFFF00"
          />
        </>
      ) : (
        <>
          <rect width="30" height="20" fill="#012169" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" strokeWidth="4" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M15,0 v20 M0,10 h30" stroke="#fff" strokeWidth="6" />
          <path d="M15,0 v20 M0,10 h30" stroke="#C8102E" strokeWidth="4" />
        </>
      )}
    </svg>
  );
}

/**
 * Locale switch for the public header and the workspace header: a two-sided toggle
 * (flag + VI | flag + EN) whose white thumb slides under the current language.
 * Switching keeps the current route, query string and hash (FE-I18N-01 §5.4).
 * It is a radio group, so arrow keys move between the two languages too.
 */
export function LanguageSwitcher({
  variant = "light",
}: {
  variant?: "light" | "dark" | "minimal";
}) {
  const t = useTranslations("common.language");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname(); // locale-less pathname from next-intl
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const onDark = variant === "dark";

  function switchTo(next: AppLocale) {
    if (next === locale || isPending) return;
    startTransition(() => {
      const search = typeof window === "undefined" ? "" : window.location.search;
      const hash = typeof window === "undefined" ? "" : window.location.hash;
      // next-intl router re-prefixes the locale and keeps this exact path.
      router.replace(`${pathname}${search}${hash}`, { locale: next });
    });
  }

  const index = routing.locales.indexOf(locale);

  return (
    <div
      role="radiogroup"
      aria-label={t("label")}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
        const count = routing.locales.length;
        switchTo(routing.locales[(index + step + count) % count]);
      }}
      className={cn(
        "relative inline-grid h-8 w-fit shrink-0 grid-cols-2 rounded-full p-0.5 transition-colors",
        onDark ? "bg-white/15 backdrop-blur-sm" : "bg-slate-100",
        isPending && "opacity-60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.22)] transition-transform duration-300 ease-out motion-reduce:transition-none",
          index === 1 && "translate-x-full",
        )}
      />
      {routing.locales.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={active ? LOCALE_LABELS[item] : t("switchTo", { language: t(item) })}
            tabIndex={active ? 0 : -1}
            onClick={() => switchTo(item)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
              active
                ? "text-[#123b70]"
                : onDark
                  ? "text-white/85 hover:text-white"
                  : "text-slate-500 hover:text-slate-800",
              onDark ? "focus-visible:outline-white" : "focus-visible:outline-[#123b70]",
            )}
          >
            <LocaleFlag locale={item} />
            {LOCALE_CODES[item]}
          </button>
        );
      })}
    </div>
  );
}
