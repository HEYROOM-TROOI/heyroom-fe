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

/**
 * Locale switch for the public header and the workspace header: plain "VI | EN" with the
 * current language in bold. No flags: they stand for countries, not languages. The full
 * language name is in the tooltip and for screen readers.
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
      className={cn("inline-flex w-fit shrink-0 items-center", isPending && "opacity-60")}
    >
      {routing.locales.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={active ? LOCALE_LABELS[item] : t("switchTo", { language: t(item) })}
            title={LOCALE_LABELS[item]}
            tabIndex={active ? 0 : -1}
            onClick={() => switchTo(item)}
            className={cn(
              "inline-flex h-8 min-w-9 items-center justify-center rounded-md px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2",
              // A thin line between the languages.
              "not-first:before:mr-2 not-first:before:-ml-2 not-first:before:h-3.5 not-first:before:w-px not-first:before:content-['']",
              onDark
                ? "before:bg-white/40 focus-visible:outline-white"
                : "before:bg-slate-300 focus-visible:outline-[#123b70]",
              active
                ? cn("font-bold", onDark ? "text-white" : "text-[#123b70]")
                : cn(
                    "font-medium",
                    onDark
                      ? "text-white/70 hover:text-white"
                      : "text-slate-500 hover:text-slate-900",
                  ),
            )}
          >
            {LOCALE_CODES[item]}
          </button>
        );
      })}
    </div>
  );
}
