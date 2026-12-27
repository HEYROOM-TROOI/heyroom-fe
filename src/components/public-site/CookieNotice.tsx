"use client";

import { useSyncExternalStore } from "react";
import { Cookie } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/** Raise the number when the cookies we use change, so everybody is told again. */
const STORAGE_KEY = "heyroom.cookie-notice.v1";
const CHANGED = "heyroom:cookie-notice";
/** Workspaces, printed pages and the signing page, where it would cover work in progress. */
const HIDDEN_ON =
  /^\/(admin|owner|staff|tenant|print)(\/|$)|^\/account\/contracts\/[^/]+\/sign/;

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
};
// When storage is blocked the notice stays closed until the page is reloaded.
let dismissed = false;
const isDismissed = () => {
  try {
    return dismissed || localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return dismissed;
  }
};

/**
 * Says which cookies HeyRoom uses. It informs and does not ask: every cookie here is needed to run the site,
 * so there is nothing to refuse. Analytics or ads would mean asking first, with "refuse" as easy as "accept".
 */
export function CookieNotice() {
  const t = useTranslations("public.cookieNotice");
  const pathname = usePathname();
  const hidden = useSyncExternalStore(subscribe, isDismissed, () => true);
  if (hidden || HIDDEN_ON.test(pathname)) return null;

  const dismiss = () => {
    dismissed = true;
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // `dismissed` covers this visit.
    }
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <section
      aria-label={t("title")}
      data-cookie-notice
      data-holds-invite
      // Rumi keeps the bottom-right corner, so on phones this stops short of it; it also waits there while a
      // toast is up, because both would sit at the bottom.
      className="animate-in fade-in slide-in-from-bottom-4 fixed right-[4.5rem] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 z-30 rounded-2xl border border-[#e8e2d8] bg-white p-4 text-slate-700 shadow-[0_18px_44px_-18px_rgba(11,37,69,0.45)] duration-300 motion-reduce:animate-none sm:right-auto sm:bottom-5 sm:left-5 sm:w-[23rem] sm:p-5 max-sm:[body:has([data-sonner-toast])_&]:hidden"
    >
      <h2 className="flex items-center gap-2.5 text-base font-semibold text-[#152b43]">
        <Cookie className="size-5 shrink-0 text-[#b85e15]" aria-hidden="true" />
        {t("title")}
      </h2>
      <p className="mt-1.5 text-sm leading-6">{t("body")}</p>
      <div className="mt-3 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={dismiss}
          className="h-11 rounded-lg bg-[#123b70] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          {t("ok")}
        </button>
        <Link
          href={{ pathname: "/privacy-policy", hash: "cookie" }}
          className="-mr-3 inline-flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#123b70] hover:underline focus-visible:outline-2 focus-visible:outline-[#123b70]"
        >
          {t("details")}
        </Link>
      </div>
    </section>
  );
}
