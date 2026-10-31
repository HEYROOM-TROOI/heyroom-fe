"use client";

import { useLocale, useTranslations } from "next-intl";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, Languages } from "lucide-react";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_LABELS: Record<AppLocale, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

/**
 * Locale switcher for the public header and the workspace header.
 * Switching keeps the current route, query string and hash (FE-I18N-01 §5.4).
 * Keyboard access, aria-expanded and the selected state come from the Radix
 * menu; the current locale is marked with aria-checked + check icon.
 */
export function LanguageSwitcher({ variant = "light" }: { variant?: "light" | "dark" }) {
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
          "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2",
          variant === "light"
            ? "border-[#ddd5c8] bg-white/80 text-slate-700 hover:border-[#c6b59b] focus-visible:outline-[#123b70]"
            : "border-white/20 bg-white/10 text-slate-100 hover:bg-white/20 focus-visible:outline-white",
          isPending && "opacity-60",
        )}
      >
        <Languages className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">{LOCALE_LABELS[locale]}</span>
        <span className="uppercase sm:hidden">{locale}</span>
        <svg
          className="size-3.5 opacity-60"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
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
              <span>{t(item)}</span>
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
