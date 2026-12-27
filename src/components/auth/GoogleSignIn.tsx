"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AuthNotice } from "@/components/auth/auth-ui";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import baseConfig from "@/lib/configs/base";

// Google refuses to open inside other apps' own browsers (Error 403: disallowed_useragent).
const IN_APP_BROWSER =
  /Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|musical_ly|TikTok|Line\/|; wv\)/i;

const REASONS = [
  "cancelled",
  "expired",
  "unavailable",
  "email_unverified",
  "email_in_use",
  "locked",
  "failed",
] as const;

/** "Continue with Google" plus the line that separates it from the email form. */
export function GoogleSignIn({ divider }: { divider: string }) {
  const t = useTranslations("auth.google");
  const locale = useLocale();
  const [leaving, setLeaving] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // Coming back with the browser's Back button shows the page as it was left.
  useEffect(() => {
    const reset = () => setLeaving(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const start = () => {
    if (IN_APP_BROWSER.test(navigator.userAgent)) {
      setBlocked(true);
      return;
    }
    setLeaving(true);
    const query = new URLSearchParams({ locale });
    const returnTo = safeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));
    if (returnTo) query.set("returnTo", returnTo);
    const api = baseConfig.backendDomain?.replace(/\/+$/, "") ?? "";
    window.location.assign(`${api}/api/v1/auth/google/start?${query}`);
  };

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <GoogleProblem />
      </Suspense>
      {/* Logo and colours follow https://developers.google.com/identity/branding-guidelines, with the light border
          of the button that Google itself draws. */}
      <button
        type="button"
        onClick={start}
        disabled={leaving}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#c4c7c5] bg-white px-4 text-base font-medium text-[#1f1f1f] transition-colors hover:bg-[#f7f8f8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:opacity-60"
      >
        <GoogleLogo />
        {leaving ? t("opening") : t("continue")}
      </button>
      {blocked ? <AuthNotice tone="info">{t("inAppBrowser")}</AuthNotice> : null}
      <div className="flex items-center gap-4 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        {divider}
        <span className="h-px flex-1 bg-slate-200" />
      </div>
    </div>
  );
}

/** What went wrong at Google; the backend sends the browser back with ?google=<reason>. */
function GoogleProblem() {
  const t = useTranslations("auth.google.problem");
  const value = useSearchParams().get("google");
  const reason = REASONS.find((item) => item === value);
  if (!reason) return null;
  return (
    <AuthNotice tone={reason === "cancelled" || reason === "expired" ? "info" : "error"}>
      {t(reason)}
    </AuthNotice>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
