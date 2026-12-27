"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useLoginWeb } from "@/api/endpoints/authentication";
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
import { noteGoodMoment } from "@/lib/pwa/install";
import { useAuthStore } from "@/lib/stores";
import { createLoginSchema, type LoginFormValues } from "@/lib/validations";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import { getProfile } from "@/api/endpoints/authentication";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { Link, useRouter } from "@/i18n/navigation";

function RegisterLink() {
  const t = useTranslations("auth.login");
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));
  return (
    <Link
      href={returnTo ? `/register?returnTo=${encodeURIComponent(returnTo)}` : "/register"}
      className={AUTH_LINK}
    >
      {t("registerLink")}
    </Link>
  );
}

export default function LoginPage() {
  const t = useTranslations("auth.login");
  const tv = useTranslations("validation.auth");
  const locale = useLocale() as "vi" | "en";
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const loginMutation = useLoginWeb();
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(createLoginSchema((key) => tv(key))),
  });
  const onSubmit = async (values: LoginFormValues) => {
    setUnverifiedEmail(null);
    try {
      const response = await loginMutation.mutateAsync({ data: values });
      const loginData = response.data;
      if (!loginData?.user) return setError("root", { message: t("errorInvalidResponse") });
      setAuth(mapPublicUser(loginData.user));
      try {
        const profile = await getProfile();
        if (profile.data) setAuth(mapPublicUser(profile.data));
      } catch {
        // The successful login session remains usable if profile enrichment is temporarily unavailable.
      }
      noteGoodMoment();
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      router.replace(returnTo ?? "/");
    } catch (error) {
      // B-10 F2: the rate limiter (429) is not a credential problem — say so
      // instead of the generic wrong-password message.
      const apiError = error as {
        status?: number;
        data?: {
          errors?: Array<{ code?: string; messages?: { vi?: string; en?: string } }>;
        };
      };
      if (apiError.data?.errors?.some((item) => item.code === "EMAIL_NOT_VERIFIED")) {
        setError("root", { message: t("errorEmailNotVerified") });
        setUnverifiedEmail(values.email.trim().toLowerCase());
        return;
      }
      // A locked account: the server only says why after the right password.
      const inactive = apiError.data?.errors?.find((item) => item.code === "ACCOUNT_INACTIVE");
      if (inactive) {
        setError("root", {
          message: inactive.messages?.[locale] ?? t("errorAccountInactive"),
        });
        return;
      }
      setError(
        "root",
        apiError.status === 429
          ? { message: t("errorRateLimited") }
          : { message: t("errorInvalidCredentials") },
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
        <Input
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          className={AUTH_INPUT}
          error={errors.email?.message}
          {...register("email")}
        />
        <div className="relative">
          <PasswordInput
            label={t("passwordLabel")}
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            className={AUTH_INPUT}
            error={errors.password?.message}
            {...register("password")}
          />
          <Link
            href="/forgot-password"
            className={`absolute -top-1.5 right-0 inline-flex h-8 items-center text-sm ${AUTH_LINK}`}
          >
            {t("forgotPassword")}
          </Link>
        </div>
        {errors.root && (
          <AuthNotice>
            {errors.root.message}
            {unverifiedEmail && (
              <Link
                href={`/register/verify?email=${encodeURIComponent(unverifiedEmail)}`}
                className="mt-1 block font-semibold underline underline-offset-4"
              >
                {t("verifyNowLink")}
              </Link>
            )}
          </AuthNotice>
        )}
        <Button type="submit" loading={isSubmitting} size="lg" className={AUTH_SUBMIT}>
          {t("submit")}
        </Button>
      </form>
      <p className="mt-6 text-base text-slate-600">
        {t("noAccount")}{" "}
        <Suspense
          fallback={
            <Link href="/register" className={AUTH_LINK}>
              {t("registerLink")}
            </Link>
          }
        >
          <RegisterLink />
        </Suspense>
      </p>
      <AuthFootnote>
        {t("agreePrefix")}{" "}
        <Link href="/privacy-policy" className="underline underline-offset-2">
          {t("privacyLink")}
        </Link>
        {t("agreeSuffix")}
        <Link
          href="/delete-account"
          className="block w-fit underline underline-offset-2 max-lg:mt-1 max-lg:leading-11"
        >
          {t("deleteAccount")}
        </Link>
      </AuthFootnote>
    </>
  );
}
