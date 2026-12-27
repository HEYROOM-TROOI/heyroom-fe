"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useDeleteAccountByOtp,
  useDeleteAccountSendOtp,
} from "@/api/endpoints/authentication";
import {
  AUTH_INPUT,
  AUTH_LINK,
  AUTH_SUBMIT,
  AuthHeading,
  AuthNotice,
  CodeInput,
} from "@/components/auth/auth-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { parseApiError } from "@/lib/utils/api-error";

const RESEND_COOLDOWN_SECONDS = 60;

/** Email → six-digit code → the account is gone. Red is kept for the last button only. */
export default function DeleteAccountPage() {
  const t = useTranslations("auth.deleteAccount");
  const locale = useLocale() as "vi" | "en";
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const signedInEmail = useAuthStore((state) => state.user?.email ?? "");
  const [step, setStep] = useState<"email" | "code" | "done">("email");
  const [typedEmail, setTypedEmail] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const sendCode = useDeleteAccountSendOtp();
  const remove = useDeleteAccountByOtp();
  const email = (typedEmail ?? signedInEmail).trim().toLowerCase();

  const waiting = cooldown > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  const explain = (problem: unknown, fallback: string) => {
    const status = (problem as { status?: number }).status;
    if (status === 429) return t("rateLimited");
    // Nothing came back, so the only text there is comes from the browser, in English.
    if (!status) return fallback;
    return parseApiError(problem, locale).message || fallback;
  };

  const send = async (again: boolean) => {
    setError(null);
    setNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t("emailInvalid"));
    try {
      await sendCode.mutateAsync({ data: { email } });
      setStep("code");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      if (again) setNotice(t("resent"));
    } catch (problem) {
      setError(explain(problem, t("sendFailed")));
    }
  };

  const confirm = async () => {
    setError(null);
    setNotice(null);
    if (!/^\d{6}$/.test(code)) return setError(t("otpInvalid"));
    try {
      await remove.mutateAsync({ data: { email, code } });
      queryClient.clear();
      clearAuth();
      // The signed-in email is gone from the store now; the last screen still names it.
      setTypedEmail(email);
      setStep("done");
    } catch (problem) {
      setError(explain(problem, t("deleteFailed")));
    }
  };

  if (step === "done")
    return (
      <div role="status">
        <CheckCircle2 className="mb-4 size-11 text-emerald-600" aria-hidden="true" />
        <AuthHeading title={t("successTitle")}>
          {t.rich("successDescription", {
            email,
            b: (chunks) => <strong className="break-words text-slate-900">{chunks}</strong>,
          })}
        </AuthHeading>
        <Button asChild size="lg" className={`mt-7 ${AUTH_SUBMIT}`}>
          <Link href="/">{t("goHome")}</Link>
        </Button>
      </div>
    );

  if (step === "email")
    return (
      <>
        <AuthHeading title={t("emailStepTitle")}>{t("emailStepSubtitle")}</AuthHeading>
        <form
          noValidate
          className="mt-7 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void send(false);
          }}
        >
          <Input
            label={t("emailLabel")}
            type="email"
            autoComplete="email"
            placeholder="ban@email.com"
            className={AUTH_INPUT}
            value={typedEmail ?? signedInEmail}
            onChange={(event) => setTypedEmail(event.target.value)}
          />
          <AuthNotice tone="warning">{t("emailWarning")}</AuthNotice>
          {error ? <AuthNotice>{error}</AuthNotice> : null}
          <Button type="submit" size="lg" loading={sendCode.isPending} className={AUTH_SUBMIT}>
            {t("sendOtp")}
          </Button>
        </form>
        <Link
          href="/"
          className={`mt-4 inline-flex min-h-11 items-center self-start ${AUTH_LINK}`}
        >
          {t("keepAccount")}
        </Link>
      </>
    );

  return (
    <>
      <AuthHeading title={t("otpStepTitle")}>
        {t.rich("otpStepSubtitle", {
          email,
          b: (chunks) => <strong className="break-words text-slate-900">{chunks}</strong>,
        })}
      </AuthHeading>
      <form
        noValidate
        className="mt-7 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void confirm();
        }}
      >
        <CodeInput
          label={t("otpLabel")}
          autoFocus
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        {error ? <AuthNotice>{error}</AuthNotice> : null}
        {notice ? <AuthNotice tone="success">{notice}</AuthNotice> : null}
        <Button
          type="submit"
          size="lg"
          loading={remove.isPending}
          className="bg-error-600 hover:bg-error-700 focus-visible:ring-error-500 h-12 w-full rounded-md text-base font-semibold"
        >
          {t("deletePermanently")}
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap gap-x-6">
        <button
          type="button"
          onClick={() => void send(true)}
          disabled={waiting || sendCode.isPending}
          className={`min-h-11 text-sm ${AUTH_LINK} disabled:text-slate-500 disabled:no-underline`}
        >
          {waiting ? t("resendIn", { seconds: cooldown }) : t("resend")}
        </button>
        <button
          type="button"
          onClick={() => {
            setStep("email");
            setCode("");
            setError(null);
          }}
          className="min-h-11 text-sm font-semibold text-slate-600 hover:underline"
        >
          {t("changeEmail")}
        </button>
      </div>
    </>
  );
}
