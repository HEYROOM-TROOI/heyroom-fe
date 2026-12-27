"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useResendVerification, useVerifyEmail } from "@/api/endpoints/authentication";
import {
  AUTH_LINK,
  AUTH_SUBMIT,
  AuthHeading,
  AuthNotice,
  CodeInput,
} from "@/components/auth/auth-ui";
import { Button } from "@/components/ui/button";
import { createVerifyEmailSchema, type VerifyEmailFormValues } from "@/lib/validations";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { Link, useRouter } from "@/i18n/navigation";

const RESEND_COOLDOWN_DEFAULT_SECONDS = 60;
const SUCCESS_REDIRECT_DELAY_MS = 1200;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ApiErrorBody {
  message?: string;
  message_en?: string;
  errors?: Array<{ field?: string; code?: string; messages?: { vi?: string; en?: string } }>;
}

function extractError(
  error: unknown,
  fallback: string,
  locale: "vi" | "en",
): { message: string; code?: string } {
  // The shared axios interceptor rejects with { status, message, data } —
  // data carries the backend ErrorResponse with a structured errors array.
  const body = (error as { data?: ApiErrorBody })?.data;
  const violation = body?.errors?.[0];
  const messages = violation?.messages;
  return {
    // Bilingual API contract: page locale first, then the other language.
    message: messages?.[locale] ?? messages?.vi ?? messages?.en ?? body?.message ?? fallback,
    code: violation?.code,
  };
}

function VerifyEmailForm() {
  const t = useTranslations("auth.verify");
  const tv = useTranslations("validation.auth");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  // The email is decided by the registration step that led here; it is context,
  // not a field the user should edit on this screen.
  const rawEmail = searchParams.get("email")?.trim().toLowerCase() ?? "";
  const email = EMAIL_PATTERN.test(rawEmail) ? rawEmail : "";
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState<string | null>(
    searchParams.get("sent") === "0" ? t("noticeNotSent") : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(createVerifyEmailSchema((key) => tv(key))),
  });
  const code = watch("code") ?? "";

  const onSubmit = async (values: VerifyEmailFormValues) => {
    setError(null);
    try {
      await verifyMutation.mutateAsync({ data: { email, code: values.code } });
      setVerified(true);
    } catch (mutationError) {
      const extracted = extractError(mutationError, t("errorGeneric"), locale);
      setError(extracted.code === "INVALID_CODE" ? t("errorInvalidCode") : extracted.message);
      // Let the user type the next code immediately instead of backspacing.
      setValue("code", "");
    }
  };

  // The OTP confirms itself: six digits trigger verification without a button,
  // and success moves the user to login automatically.
  useEffect(() => {
    if (verified || isSubmitting || verifyMutation.isPending || !email) return;
    if (/^\d{6}$/.test(code)) {
      handleSubmit(onSubmit)();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  useEffect(() => {
    if (!verified) return;
    const timer = setTimeout(
      () =>
        router.push(returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"),
      SUCCESS_REDIRECT_DELAY_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verified]);

  const handleResend = async () => {
    if (!email || cooldown > 0 || resendMutation.isPending) return;
    setError(null);
    setNotice(null);
    try {
      const response = await resendMutation.mutateAsync({ data: { email } });
      const result = response.data;
      if (result?.sent) {
        setNotice(t("resendSuccess", { email }));
      } else {
        setNotice(
          result?.retry_after_seconds
            ? t("resendFailedRetry", { seconds: result.retry_after_seconds })
            : t("resendFailedDefault"),
        );
      }
      setCooldown(result?.retry_after_seconds ?? RESEND_COOLDOWN_DEFAULT_SECONDS);
    } catch {
      setNotice(t("resendError"));
    }
  };

  if (!email) {
    // Direct visit without the registration handoff cannot verify anything;
    // point the user back instead of rendering a dead OTP box.
    return (
      <>
        <AuthHeading title={t("noEmailTitle")}>{t("noEmailDescription")}</AuthHeading>
        <div className="mt-7 space-y-3">
          <Button asChild size="lg" className={AUTH_SUBMIT}>
            <Link href="/register">{t("registerLink")}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 w-full rounded-md text-base"
          >
            <Link href="/login">{t("loginLink")}</Link>
          </Button>
        </div>
      </>
    );
  }

  if (verified) {
    return (
      <div role="status">
        <CheckCircle2 className="mb-4 size-11 text-emerald-600" aria-hidden="true" />
        <AuthHeading title={t("verifiedTitle")}>{t("redirectingToLogin")}</AuthHeading>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title={t("title")}>
        {t("codeSentPrefix")} <strong className="break-words text-slate-900">{email}</strong>{" "}
        {t("codeSentSuffix")}
      </AuthHeading>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <CodeInput
          {...register("code")}
          label={t("codeLabel")}
          data-rumi="verify-code"
          autoFocus
          error={errors.code?.message}
          disabled={isSubmitting || verified}
        />
        {error && <AuthNotice>{error}</AuthNotice>}
        {notice && <AuthNotice tone="info">{notice}</AuthNotice>}
      </form>
      <p className="mt-6 text-sm text-slate-500">{t("resendPrompt")}</p>
      <button
        type="button"
        onClick={() => void handleResend()}
        disabled={cooldown > 0 || resendMutation.isPending}
        className={`min-h-11 self-start text-sm ${AUTH_LINK} disabled:text-slate-500 disabled:no-underline`}
      >
        {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
      </button>
    </>
  );
}

export default function VerifyEmailPage() {
  const t = useTranslations("auth.verify");
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">{t("loading")}</p>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
