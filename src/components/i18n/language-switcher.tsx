"use client";

import { useLocale, useTranslations } from "next-intl";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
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
      className="h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] shadow-sm"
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
 * Locale switcher for the public header and the workspace header.
 * Switching keeps the current route, query string and hash (FE-I18N-01 §5.4).
 * Keyboard access, aria-expanded and the selected state come from the Radix
 * menu; the current locale is marked with aria-checked + check icon.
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

  function switchTo(next: AppLocale) {
    if (next === locale || isPending) return;
    startTransition(() => {
      const search = typeof window === "undefined" ? "" : window.location.search;
      const hash = typeof window === "undefined" ? "" : window.location.hash;
      // next-intl router re-prefixes the locale and keeps this exact path.
      router.replace(`${pathname}${search}${hash}`, { locale: next });
    });
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t("current")}
        className={cn(
          "inline-flex min-h-11 items-center gap-1.5 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2",
          variant === "minimal"
            ? "rounded-md bg-transparent px-2 text-slate-700 hover:bg-slate-100 focus-visible:outline-[#123b70]"
            : "rounded-full border px-3",
          variant === "light"
            ? "border-[#ddd5c8] bg-white/80 text-slate-700 hover:border-[#c6b59b] focus-visible:outline-[#123b70]"
            : variant === "dark"
              ? "border-white/20 bg-white/10 text-slate-100 hover:bg-white/20 focus-visible:outline-white"
              : "",
          isPending && "opacity-60",
        )}
      >
        <LocaleFlag locale={locale} />
        <span
          className={cn(
            "font-semibold tracking-wide uppercase",
            variant === "minimal" ? "text-sm" : "text-xs",
          )}
        >
          {LOCALE_CODES[locale]}
        </span>
        <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          {routing.locales.map((item) => (
            <DropdownMenu.Item
              key={item}
              onSelect={() => switchTo(item)}
              aria-current={item === locale ? "true" : undefined}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors outline-none",
                item === locale
                  ? "font-semibold text-[#123b70] data-[highlighted]:bg-[#123b70]/10"
                  : "text-slate-600 data-[highlighted]:bg-slate-100",
              )}
            >
              <LocaleFlag locale={item} />
              <span className="flex-1 text-left">{LOCALE_LABELS[item]}</span>
              {item === locale ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <span className="sr-only">{t("switchTo", { language: t(item) })}</span>
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
