"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useLoginWeb } from "@/api/endpoints/authentication";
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
      className="font-semibold text-[#b85e15] hover:underline"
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
    <main className="grid min-h-screen bg-[#f7f4ed] lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-[#123b70] lg:block">
        <Image
          src="/thumnail.png"
          alt={t("heroImageAlt")}
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(8,35,69,0.9),rgba(18,59,112,0.44),rgba(18,59,112,0.15))]" />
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
          <div className="max-w-md">
            <ShieldCheck className="size-7 text-[#f6a12d]" />
            <h2 className="mt-7 text-4xl leading-tight font-semibold tracking-[-0.04em]">
              {t("heroTitle")}
            </h2>
            <p className="mt-5 text-base leading-7 text-white/80">{t("heroSubtitle")}</p>
          </div>
          <p className="text-sm text-white/70">{t("heroCopyright")}</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" /> {t("backHome")}
          </Link>
          <div className="mt-10 flex items-center justify-between">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32 lg:hidden"
            />
            <p className="text-sm text-slate-500">
              {t("noAccount")}{" "}
              <Suspense fallback={<Link href="/register">{t("registerLink")}</Link>}>
                <RegisterLink />
              </Suspense>
            </p>
          </div>
          <h1 className="mt-12 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
            {t("welcomeTitle")}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t("welcomeSubtitle")}</p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-5" noValidate>
            <Input
              label={t("emailLabel")}
              type="email"
              autoComplete="email"
              placeholder="ban@heyroom.vn"
              error={errors.email?.message}
              leftElement={<Mail className="size-4" />}
              {...register("email")}
            />
            <Input
              label={t("passwordLabel")}
              type="password"
              autoComplete="current-password"
              placeholder={t("passwordPlaceholder")}
              error={errors.password?.message}
              leftElement={<LockKeyhole className="size-4" />}
              {...register("password")}
            />
            {errors.root && (
              <p
                role="alert"
                className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
              >
                {errors.root.message}
              </p>
            )}
            {unverifiedEmail && (
              <Link
                href={`/register/verify?email=${encodeURIComponent(unverifiedEmail)}`}
                className="text-sm font-semibold text-[#b85e15] hover:underline"
              >
                {t("verifyNowLink")}
              </Link>
            )}
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[#b85e15] hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>
            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="h-12 w-full rounded-full bg-[#123b70] hover:bg-[#0d2f5b]"
            >
              {t("submit")} <ArrowRight className="size-4" />
            </Button>
          </form>
          <p className="mt-10 text-xs leading-5 text-slate-500">
            {t("agreePrefix")}{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2">
              {t("privacyLink")}
            </Link>{" "}
            {t("agreeSuffix")}
          </p>
          <Link
            href="/delete-account"
            className="mt-2 inline-flex min-h-11 items-center text-xs text-slate-500 underline underline-offset-2 hover:text-slate-700"
          >
            {t("deleteAccount")}
          </Link>
        </div>
      </section>
    </main>
  );
}
