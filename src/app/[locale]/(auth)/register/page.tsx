"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { useRegister } from "@/api/endpoints/authentication";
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
    case "confirm" + "_password":
      return "confirmPassword";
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
          <div className="mt-10 flex items-center justify-between">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32 lg:hidden"
            />
            <p className="text-sm text-slate-500">
              {t("haveAccount")}{" "}
              <Link href="/login" className="font-semibold text-[#b85e15] hover:underline">
                {t("loginLink")}
              </Link>
            </p>
          </div>
          <h1 className="mt-12 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
            {t("title")}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t("subtitle")}</p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-9 space-y-5" noValidate>
            <div data-rumi="register-name" className="grid gap-5 sm:grid-cols-2">
              <Input
                label={t("lastNameLabel")}
                autoComplete="family-name"
                placeholder={t("lastNamePlaceholder")}
                error={errors.lastName?.message}
                leftElement={<UserRound className="size-4" />}
                {...register("lastName")}
              />
              <Input
                label={t("firstNameLabel")}
                autoComplete="given-name"
                placeholder={t("firstNamePlaceholder")}
                error={errors.firstName?.message}
                {...register("firstName")}
              />
            </div>
            <Input
              data-rumi="register-email"
              label={t("emailLabel")}
              type="email"
              autoComplete="email"
              placeholder="ban@heyroom.vn"
              error={errors.email?.message}
              leftElement={<Mail className="size-4" />}
              {...register("email")}
            />
            <Input
              label={t("phoneLabel")}
              type="tel"
              autoComplete="tel"
              placeholder="090 123 4567"
              error={errors.phone?.message}
              leftElement={<Phone className="size-4" />}
              {...register("phone")}
            />
            <div data-rumi="register-password" className="grid gap-5 sm:grid-cols-2">
              <Input
                label={t("passwordLabel")}
                type="password"
                autoComplete="new-password"
                placeholder={t("passwordPlaceholder")}
                error={errors.password?.message}
                leftElement={<LockKeyhole className="size-4" />}
                {...register("password")}
              />
              <Input
                label={t("confirmPasswordLabel")}
                type="password"
                autoComplete="new-password"
                placeholder={t("confirmPasswordPlaceholder")}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>
            {errors.root && (
              <p
                role="alert"
                className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
              >
                {errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              data-rumi="register-submit"
              loading={isSubmitting}
              size="lg"
              className="h-12 w-full rounded-full bg-[#123b70] hover:bg-[#0d2f5b]"
            >
              {t("submit")} <ArrowRight className="size-4" />
            </Button>
          </form>
          <p className="mt-7 text-xs leading-5 text-slate-500">
            {t("agreePrefix")}{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2">
              {t("privacyLink")}
            </Link>{" "}
            {t("agreeSuffix")}
          </p>
        </div>
      </section>
    </main>
  );
}
