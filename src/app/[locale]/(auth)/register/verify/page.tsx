"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck, MailWarning, RefreshCw } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useResendVerification, useVerifyEmail } from "@/api/endpoints/authentication";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

  const codeField = register("code");

  if (!email) {
    // Direct visit without the registration handoff cannot verify anything;
    // point the user back instead of rendering a dead OTP box.
    return (
      <div className="mt-12">
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-slate-900">
          {t("noEmailTitle")}
        </h1>
        <p className="mt-3 text-base text-slate-600">{t("noEmailDescription")}</p>
        <div className="mt-8 flex gap-3">
          <Button
            onClick={() => router.push("/register")}
            size="lg"
            className="h-12 rounded-full bg-[#123b70] px-6 hover:bg-[#0d2f5b]"
          >
            {t("registerLink")}
          </Button>
          <Button
            onClick={() => router.push("/login")}
            size="lg"
            variant="outline"
            className="h-12 rounded-full px-6"
          >
            {t("loginLink")}
          </Button>
        </div>
      </div>
    );
  }

  if (verified) {
    return (
      <div className="mt-12 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50">
          <MailCheck className="size-7 text-emerald-600" />
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
          {t("verifiedTitle")}
        </h1>
        <p className="mt-3 text-base text-slate-600">{t("redirectingToLogin")}</p>
      </div>
    );
  }

  return (
    <>
      <h1 className="mt-12 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
        {t("title")}
      </h1>
      <p className="mt-3 text-base text-slate-600">
        {t("codeSentPrefix")} <span className="font-semibold text-slate-900">{email}</span>{" "}
        {t("codeSentSuffix")}
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-9 space-y-5" noValidate>
        <Input
          {...codeField}
          onChange={(event) => {
            // Digits only, 6 max — pasted codes with spaces or dashes still work.
            event.currentTarget.value = event.currentTarget.value
              .replace(/\D/g, "")
              .slice(0, 6);
            codeField.onChange(event);
          }}
          label={t("codeLabel")}
          inputMode="numeric"
          autoComplete="one-time-code"
          data-rumi="verify-code"
          autoFocus
          placeholder="000000"
          error={errors.code?.message}
          className="h-14 text-center text-2xl font-semibold tracking-[0.5em]"
          disabled={isSubmitting || verified}
        />
        {error && (
          <p
            role="alert"
            className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            <MailWarning className="mr-2 inline size-4" />
            {notice}
          </p>
        )}
      </form>
      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-slate-500">{t("resendPrompt")}</span>
        <Button
          type="button"
          variant="ghost"
          onClick={handleResend}
          disabled={cooldown > 0 || resendMutation.isPending}
          className="h-auto p-0 font-semibold text-[#b85e15] hover:bg-transparent hover:underline"
        >
          <RefreshCw className="size-4" />
          {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
        </Button>
      </div>
    </>
  );
}

export default function VerifyEmailPage() {
  const t = useTranslations("auth.verify");
  return (
    <main className="grid min-h-screen bg-[#f7f4ed] lg:grid-cols-[0.92fr_1.08fr]">
      <section className="relative hidden overflow-hidden bg-[#123b70] lg:block">
        <Image
          src="/thumnail.png"
          alt={t("heroImageAlt")}
          fill
          priority
          sizes="50vw"
          className="object-cover object-[58%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(8,35,69,0.92),rgba(18,59,112,0.5),rgba(18,59,112,0.12))]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="w-fit">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-40 brightness-0 invert"
            />
          </Link>
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-[#f6a12d]">{t("heroEyebrow")}</p>
            <h2 className="mt-5 text-4xl leading-tight font-semibold tracking-[-0.04em]">
              {t("heroTitle")}
            </h2>
            <p className="mt-5 text-base leading-7 text-white/80">{t("heroSubtitle")}</p>
          </div>
          <p className="text-sm text-white/70">{t("heroFooter")}</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" /> {t("backHome")}
          </Link>
          <div className="mt-10">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32 lg:hidden"
            />
          </div>
          <Suspense fallback={<p className="mt-12 text-sm text-slate-500">{t("loading")}</p>}>
            <VerifyEmailForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
