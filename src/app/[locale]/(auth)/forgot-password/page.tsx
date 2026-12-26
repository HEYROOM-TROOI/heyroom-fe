"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, LockKeyhole, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import {
  useForgotPasswordConfirmReset,
  useForgotPasswordSendOtp,
} from "@/api/endpoints/authentication";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createForgotPasswordSchema,
  createResetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "@/lib/validations";
import { Link } from "@/i18n/navigation";

const RESEND_COOLDOWN_SECONDS = 60;
const SUBMIT_CLASS = "h-12 w-full rounded-full bg-[#123b70] hover:bg-[#0d2f5b]";

type ApiFailure = {
  status?: number;
  data?: { errors?: Array<{ messages?: { vi?: string; en?: string } }> };
};

/** Email → six-digit code and a new password → sign in. The email is kept in memory, never in the URL. */
export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgot");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "reset" | "done">("email");

  return (
    <main className="flex min-h-screen justify-center bg-[#f7f4ed] px-5 pt-[calc(3rem+env(safe-area-inset-top))] pb-12 sm:px-8">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> {t("backLogin")}
        </Link>
        <Image
          src="/ThumnailSeo.png"
          alt="HeyRoom"
          width={728}
          height={355}
          priority
          className="mt-8 h-auto w-32"
        />
        {step === "email" ? (
          <EmailStep
            initialEmail={email}
            onSent={(value) => {
              setEmail(value);
              setStep("reset");
            }}
          />
        ) : step === "reset" ? (
          <ResetStep
            email={email}
            onChangeEmail={() => setStep("email")}
            onDone={() => setStep("done")}
          />
        ) : (
          <div className="mt-10">
            <CheckCircle2 className="size-12 text-emerald-600" aria-hidden="true" />
            <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-slate-900">
              {t("doneTitle")}
            </h1>
            <p role="status" className="mt-3 text-base text-slate-600">
              {t("doneDescription")}
            </p>
            <Button asChild size="lg" className={`mt-8 ${SUBMIT_CLASS}`}>
              <Link href="/login">{t("doneAction")}</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}

function useFailureMessage() {
  const t = useTranslations("auth.forgot");
  const locale = useLocale() as "vi" | "en";
  return (error: unknown) => {
    const failure = error as ApiFailure;
    if (failure.status === 429) return t("errorRateLimited");
    const messages = failure.data?.errors?.[0]?.messages;
    return messages?.[locale] ?? messages?.vi ?? t("errorGeneric");
  };
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
    >
      {children}
    </p>
  );
}

function EmailStep({
  initialEmail,
  onSent,
}: {
  initialEmail: string;
  onSent: (email: string) => void;
}) {
  const t = useTranslations("auth.forgot");
  const tv = useTranslations("validation.auth");
  const failureMessage = useFailureMessage();
  const send = useForgotPasswordSendOtp();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(createForgotPasswordSchema((key) => tv(key))),
    defaultValues: { email: initialEmail },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await send.mutateAsync({ data: { email: values.email } });
      onSent(values.email);
    } catch (error) {
      setError("root", { message: failureMessage(error) });
    }
  };

  return (
    <>
      <h1 className="mt-10 text-3xl font-semibold tracking-[-0.03em] text-slate-900 sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-3 text-base text-slate-600">{t("subtitle")}</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-9 space-y-5" noValidate>
        <Input
          data-rumi="forgot-email"
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="ban@heyroom.vn"
          error={errors.email?.message}
          leftElement={<Mail className="size-4" />}
          {...register("email")}
        />
        {errors.root ? <Alert>{errors.root.message}</Alert> : null}
        <Button type="submit" loading={isSubmitting} size="lg" className={SUBMIT_CLASS}>
          {t("sendCode")}
        </Button>
      </form>
    </>
  );
}

function ResetStep({
  email,
  onChangeEmail,
  onDone,
}: {
  email: string;
  onChangeEmail: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("auth.forgot");
  const tv = useTranslations("validation.auth");
  const failureMessage = useFailureMessage();
  const send = useForgotPasswordSendOtp();
  const confirm = useForgotPasswordConfirmReset();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [notice, setNotice] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(createResetPasswordSchema((key) => tv(key))),
  });

  const waiting = cooldown > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setNotice(null);
    try {
      await confirm.mutateAsync({
        data: { email, code: values.code, new_password: values.password },
      });
      onDone();
    } catch (error) {
      setError("root", { message: failureMessage(error) });
    }
  };

  const resend = async () => {
    clearErrors("root");
    setNotice(null);
    try {
      await send.mutateAsync({ data: { email } });
      setNotice(t("resent"));
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setError("root", { message: failureMessage(error) });
    }
  };

  const codeField = register("code");
  return (
    <>
      <h1 className="mt-10 text-3xl font-semibold tracking-[-0.03em] text-slate-900 sm:text-4xl">
        {t("resetTitle")}
      </h1>
      <p className="mt-3 text-base text-slate-600">
        {t.rich("resetSubtitle", {
          email,
          b: (chunks) => <strong className="break-all text-slate-900">{chunks}</strong>,
        })}
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Input
          {...codeField}
          onChange={(event) => {
            event.currentTarget.value = event.currentTarget.value
              .replace(/\D/g, "")
              .slice(0, 6);
            void codeField.onChange(event);
          }}
          data-rumi="forgot-code"
          label={t("codeLabel")}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          placeholder="000000"
          error={errors.code?.message}
          className="h-14 text-center text-2xl font-semibold tracking-[0.4em]"
        />
        <Input
          label={t("newPasswordLabel")}
          type="password"
          autoComplete="new-password"
          placeholder={t("newPasswordPlaceholder")}
          error={errors.password?.message}
          leftElement={<LockKeyhole className="size-4" />}
          {...register("password")}
        />
        <Input
          label={t("confirmPasswordLabel")}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          leftElement={<LockKeyhole className="size-4" />}
          {...register("confirmPassword")}
        />
        {errors.root ? <Alert>{errors.root.message}</Alert> : null}
        {notice ? (
          <p role="status" className="text-sm text-emerald-700">
            {notice}
          </p>
        ) : null}
        <Button
          type="submit"
          data-rumi="forgot-save"
          loading={isSubmitting}
          size="lg"
          className={SUBMIT_CLASS}
        >
          {t("resetSubmit")}
        </Button>
      </form>
      <p className="mt-6 text-sm text-slate-500">{t("notReceived")}</p>
      <div className="mt-1 flex flex-wrap gap-x-6">
        <button
          type="button"
          onClick={() => void resend()}
          disabled={waiting || send.isPending}
          className="min-h-11 text-sm font-semibold text-[#b85e15] hover:underline disabled:text-slate-400 disabled:no-underline"
        >
          {waiting ? t("resendIn", { seconds: cooldown }) : t("resend")}
        </button>
        <button
          type="button"
          onClick={onChangeEmail}
          className="min-h-11 text-sm font-semibold text-slate-600 hover:underline"
        >
          {t("changeEmail")}
        </button>
      </div>
    </>
  );
}
