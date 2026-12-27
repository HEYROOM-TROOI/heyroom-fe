"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useRegister } from "@/api/endpoints/authentication";
import { PasswordInput } from "@/components/account/PasswordInput";
import {
  AUTH_INPUT,
  AUTH_LINK,
  AUTH_SUBMIT,
  AuthFootnote,
  AuthHeading,
  AuthNotice,
} from "@/components/auth/auth-ui";
import { GoogleSignIn } from "@/components/auth/GoogleSignIn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createRegisterSchema, type RegisterFormValues } from "@/lib/validations";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { Link, useRouter } from "@/i18n/navigation";

// B-10 F3: map API validation fields onto the form so a 422 failure says
// which rule failed (e.g. password contains personal info) instead of a
// generic toast. Unknown fields fall back to the root alert.
function mapApiFieldToFormField(field: string): keyof RegisterFormValues | undefined {
  switch (field) {
    case "email":
      return "email";
    case "phone":
      return "phone";
    case "first_name":
      return "firstName";
    case "last_name":
      return "lastName";
    case "password":
      return "password";
    default:
      return undefined;
  }
}

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const tv = useTranslations("validation.auth");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(createRegisterSchema((key) => tv(key))),
  });
  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const response = await registerMutation.mutateAsync({
        data: {
          email: values.email,
          password: values.password,
          first_name: values.firstName,
          last_name: values.lastName || undefined,
          phone: values.phone,
        },
      });
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      // New accounts stay pending_verification until the email OTP is confirmed;
      // verification_sent=false still lands here so the resend path is visible.
      const params = new URLSearchParams({ email: values.email.trim().toLowerCase() });
      if (returnTo) params.set("returnTo", returnTo);
      if (response.data?.verification_sent === false) params.set("sent", "0");
      router.push(`/register/verify?${params.toString()}`);
    } catch (error) {
      const apiError = error as {
        status?: number;
        data?: {
          errors?: Array<{
            field?: string;
            code?: string;
            messages?: { vi?: string; en?: string };
          }>;
        };
      };
      const isValidation = apiError.status === 422;
      const fieldErrors = new Map<keyof RegisterFormValues, string>();
      let serverRootMessage: string | null = null;
      for (const item of apiError.data?.errors ?? []) {
        // Bilingual API contract: page locale first, then the other language.
        const message = item.messages?.[locale] ?? item.messages?.vi ?? item.messages?.en;
        if (!message) continue;
        const field = item.field ? mapApiFieldToFormField(item.field) : undefined;
        if (field) {
          if (!fieldErrors.has(field)) fieldErrors.set(field, message);
        } else if (!serverRootMessage) {
          serverRootMessage = message;
        }
      }
      if (fieldErrors.size > 0) {
        for (const [field, message] of fieldErrors) {
          setError(field, { message });
        }
        return;
      }
      setError(
        "root",
        isValidation && serverRootMessage
          ? { message: serverRootMessage }
          : { message: t("errorGeneric") },
      );
    }
  };
  return (
    <>
      <AuthHeading title={t("title")}>{t("subtitle")}</AuthHeading>
      <div className="mt-8">
        <GoogleSignIn divider={t("orEmail")} />
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5" noValidate>
        <div data-rumi="register-name" className="grid grid-cols-2 gap-4">
          <Input
            label={t("lastNameLabel")}
            autoComplete="family-name"
            placeholder={t("lastNamePlaceholder")}
            className={AUTH_INPUT}
            error={errors.lastName?.message}
            {...register("lastName")}
          />
          <Input
            label={t("firstNameLabel")}
            autoComplete="given-name"
            placeholder={t("firstNamePlaceholder")}
            className={AUTH_INPUT}
            error={errors.firstName?.message}
            {...register("firstName")}
          />
        </div>
        <Input
          data-rumi="register-email"
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          className={AUTH_INPUT}
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("phoneLabel")}
          type="tel"
          autoComplete="tel"
          placeholder="090 123 4567"
          className={AUTH_INPUT}
          error={errors.phone?.message}
          {...register("phone")}
        />
        <div data-rumi="register-password">
          <PasswordInput
            label={t("passwordLabel")}
            autoComplete="new-password"
            placeholder={t("passwordPlaceholder")}
            className={AUTH_INPUT}
            error={errors.password?.message}
            {...register("password")}
          />
        </div>
        {errors.root && <AuthNotice>{errors.root.message}</AuthNotice>}
        <Button
          type="submit"
          data-rumi="register-submit"
          loading={isSubmitting}
          size="lg"
          className={AUTH_SUBMIT}
        >
          {t("submit")}
        </Button>
      </form>
      <p className="mt-6 text-base text-slate-600">
        {t("haveAccount")}{" "}
        <Suspense
          fallback={
            <Link href="/login" className={AUTH_LINK}>
              {t("loginLink")}
            </Link>
          }
        >
          <LoginLink />
        </Suspense>
      </p>
      <AuthFootnote>
        {t("agreePrefix")}{" "}
        <Link href="/privacy-policy" className="underline underline-offset-2">
          {t("privacyLink")}
        </Link>
        {t("agreeSuffix")}
      </AuthFootnote>
    </>
  );
}

/** Keeps the page the person was heading to when they switch to signing in. */
function LoginLink() {
  const t = useTranslations("auth.register");
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));
  return (
    <Link
      href={returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"}
      className={AUTH_LINK}
    >
      {t("loginLink")}
    </Link>
  );
}
