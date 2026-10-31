"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BedDouble, Mail, KeyRound, Trash2, Check, ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/utils/toast";
import {
  useDeleteAccountSendOtp,
  useDeleteAccountByOtp,
} from "@/api/endpoints/authentication";
import { useAuthStore } from "@/lib/stores";
import { useRouter } from "@/i18n/navigation";

type Step = "email" | "otp" | "success";

export default function DeleteAccountPage() {
  const t = useTranslations("auth.deleteAccount");
  const router = useRouter();
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const sendOtpMutation = useDeleteAccountSendOtp({
    mutation: {
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể gửi mã xác thực");
      },
    },
  });

  const deleteMutation = useDeleteAccountByOtp({
    mutation: {
      onSuccess: (res) => {
        if (res?.success) {
          queryClient.clear();
          clearAuth();
          setStep("success");
        } else {
          toast.error(t("deleteFailedToast"));
        }
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể xóa tài khoản");
      },
    },
  });

  // Step 1: Send OTP to email
  const handleSendOtp = () => {
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error(t("enterEmail"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error(t("emailInvalid"));
      return;
    }

    sendOtpMutation.mutate(
      { data: { email: trimmed.toLowerCase() } },
      {
        onSuccess: () => {
          toast.success(t("otpSentToast"));
          setStep("otp");
        },
      },
    );
  };

  // Step 2: Verify OTP and delete account
  const handleDelete = () => {
    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      toast.error(t("otpInvalid"));
      return;
    }

    deleteMutation.mutate({
      data: { email: email.trim().toLowerCase(), code: trimmedOtp },
    });
  };

  // Resend OTP
  const handleResendOtp = () => {
    sendOtpMutation.mutate(
      { data: { email: email.trim().toLowerCase() } },
      {
        onSuccess: () => {
          toast.success(t("otpSentToast"));
        },
      },
    );
  };

  const stepNumber = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="flex min-h-screen">
      {/* Left — Image Panel */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="/thumnail.png"
          alt={t("heroImageAlt")}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="from-error-600/80 via-error-700/60 absolute inset-0 bg-gradient-to-br to-gray-900/70" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <BedDouble className="h-6 w-6 text-white" />
            </div>
            <span className="text-lg font-bold text-white">HeyRoom</span>
          </div>

          <div className="max-w-md">
            <h2 className="text-3xl leading-tight font-bold text-white">{t("heroTitle")}</h2>
            <p className="mt-3 text-base text-white/80">{t("heroDescription")}</p>
          </div>

          <div className="flex items-center gap-6 text-sm text-white/70">
            <span>{t("heroFooterCopyright")}</span>
            <span>·</span>
            <span>{t("heroFooterPlatform")}</span>
          </div>
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="flex w-full items-center justify-center bg-gray-50 px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="bg-error-600 flex h-11 w-11 items-center justify-center rounded-xl">
              <BedDouble className="h-6 w-6 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">HeyRoom</span>
          </div>

          {/* Progress */}
          {step !== "success" && (
            <div className="mb-6 flex items-center justify-center gap-2">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                    n < stepNumber
                      ? "bg-success-500 text-white"
                      : n === stepNumber
                        ? "bg-error-600 text-white"
                        : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {n < stepNumber ? <Check className="h-4 w-4" /> : n}
                </div>
              ))}
            </div>
          )}

          {/* Step 1: Email → send OTP */}
          {step === "email" && (
            <>
              <div className="mb-8 text-center">
                <div className="bg-error-50 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full">
                  <Trash2 className="text-error-600 h-7 w-7" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                  {t("emailStepTitle")}
                </h1>
                <p className="mt-1.5 text-sm text-gray-500">{t("emailStepSubtitle")}</p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
                <div className="flex flex-col gap-5">
                  <Input
                    label={t("emailLabel")}
                    type="email"
                    placeholder="ban@example.com"
                    leftElement={<Mail className="h-4 w-4" />}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendOtp();
                    }}
                  />
                  <div className="bg-error-50 border-error-200 rounded-lg border px-4 py-3">
                    <p className="text-error-700 text-xs">{t("emailWarning")}</p>
                  </div>
                  <Button
                    className="mt-1 w-full"
                    size="lg"
                    loading={sendOtpMutation.isPending}
                    onClick={handleSendOtp}
                  >
                    {t("sendOtp")}
                  </Button>
                  <button
                    onClick={() => router.push("/login")}
                    className="text-center text-xs text-gray-400 hover:text-gray-600"
                  >
                    {t("backToLogin")}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Step 2: OTP → confirm delete */}
          {step === "otp" && (
            <>
              <div className="mb-8 text-center">
                <div className="bg-error-50 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full">
                  <KeyRound className="text-error-600 h-7 w-7" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                  {t("otpStepTitle")}
                </h1>
                <p className="mt-1.5 text-sm text-gray-500">{t("otpStepSubtitle")}</p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
                <div className="flex flex-col gap-5">
                  <Input
                    label={t("otpLabel")}
                    placeholder="000000"
                    maxLength={6}
                    className="text-center text-lg tracking-widest"
                    leftElement={<KeyRound className="h-4 w-4" />}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleDelete();
                    }}
                  />
                  <div className="bg-error-50 border-error-200 rounded-lg border px-4 py-3">
                    <p className="text-error-700 text-xs">{t("otpWarning")}</p>
                  </div>
                  <Button
                    variant="danger"
                    className="mt-1 w-full"
                    size="lg"
                    loading={deleteMutation.isPending}
                    onClick={handleDelete}
                  >
                    {t("deletePermanently")}
                  </Button>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setStep("email")}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      {t("back")}
                    </button>
                    <button
                      onClick={handleResendOtp}
                      disabled={sendOtpMutation.isPending}
                      className="text-brand-600 hover:text-brand-700 text-xs"
                    >
                      {t("resend")}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Step 3: Success */}
          {step === "success" && (
            <div className="text-center">
              <div className="bg-success-50 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                <Check className="text-success-600 h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                {t("successTitle")}
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                {t("successDescriptionPrefix")} <strong>{email}</strong>{" "}
                {t("successDescriptionSuffix")}
              </p>
              <Button className="mt-8 w-full" size="lg" onClick={() => router.push("/login")}>
                {t("goToLogin")}
              </Button>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-gray-400">{t("footerRights")}</p>
        </div>
      </div>
    </div>
  );
}
