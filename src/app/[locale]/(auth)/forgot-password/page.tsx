"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import {
  useForgotPasswordConfirmReset,
  useForgotPasswordSendOtp,
} from "@/api/endpoints/authentication";
import { PasswordInput } from "@/components/account/PasswordInput";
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
import {
  createForgotPasswordSchema,
  createResetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "@/lib/validations";
import { Link } from "@/i18n/navigation";

const RESEND_COOLDOWN_SECONDS = 60;

type ApiFailure = {
  status?: number;
  data?: { errors?: Array<{ messages?: { vi?: string; en?: string } }> };
};

/** Email → six-digit code and a new password → sign in. The email is kept in memory, never in the URL. */
export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgot");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "reset" | "done">("email");

  if (step === "email")
    return (
      <EmailStep
        initialEmail={email}
        onSent={(value) => {
          setEmail(value);
          setStep("reset");
        }}
      />
    );
  if (step === "reset")
    return (
      <ResetStep
        email={email}
        onChangeEmail={() => setStep("email")}
        onDone={() => setStep("done")}
      />
    );
  return (
    <div role="status">
      <CheckCircle2 className="mb-4 size-11 text-emerald-600" aria-hidden="true" />
      <AuthHeading title={t("doneTitle")}>{t("doneDescription")}</AuthHeading>
      <Button asChild size="lg" className={`mt-7 ${AUTH_SUBMIT}`}>
        <Link href="/login">{t("doneAction")}</Link>
      </Button>
    </div>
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
      <AuthHeading title={t("title")}>{t("subtitle")}</AuthHeading>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <Input
          data-rumi="forgot-email"
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="ban@email.com"
          className={AUTH_INPUT}
          error={errors.email?.message}
          {...register("email")}
        />
        {errors.root ? <AuthNotice>{errors.root.message}</AuthNotice> : null}
        <Button type="submit" loading={isSubmitting} size="lg" className={AUTH_SUBMIT}>
          {t("sendCode")}
        </Button>
      </form>
      <Link
        href="/login"
        className={`mt-4 inline-flex min-h-11 items-center self-start ${AUTH_LINK}`}
      >
        {t("backLogin")}
      </Link>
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

  return (
    <>
      <AuthHeading title={t("resetTitle")}>
        {t.rich("resetSubtitle", {
          email,
          b: (chunks) => <strong className="break-words text-slate-900">{chunks}</strong>,
        })}
      </AuthHeading>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <CodeInput
          {...register("code")}
          data-rumi="forgot-code"
          label={t("codeLabel")}
          autoFocus
          error={errors.code?.message}
        />
        {/* Tells password managers which account the new password belongs to. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <PasswordInput
          label={t("newPasswordLabel")}
          autoComplete="new-password"
          placeholder={t("newPasswordPlaceholder")}
          className={AUTH_INPUT}
          error={errors.password?.message}
          {...register("password")}
        />
        {errors.root ? <AuthNotice>{errors.root.message}</AuthNotice> : null}
        {notice ? <AuthNotice tone="success">{notice}</AuthNotice> : null}
        <Button
          type="submit"
          data-rumi="forgot-save"
          loading={isSubmitting}
          size="lg"
          className={AUTH_SUBMIT}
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
          className={`min-h-11 text-sm ${AUTH_LINK} disabled:text-slate-500 disabled:no-underline`}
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
