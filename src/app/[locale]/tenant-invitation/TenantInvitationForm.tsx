"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import axios from "axios";
import { CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { acceptTenantInvitation } from "@/lib/api/resident-domain";
import { useAuthStore } from "@/lib/stores/auth.store";
import { Link, useRouter } from "@/i18n/navigation";

export function TenantInvitationForm({ token }: { token: string }) {
  const router = useRouter();
  const t = useTranslations("public.tenantInvitation");
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const returnTo = `/tenant-invitation?token=${encodeURIComponent(token)}`;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!consent || fullName.trim().length < 2) {
      setError(t("validationError"));
      return;
    }
    setSaving(true);
    try {
      await acceptTenantInvitation({
        token,
        consent: true,
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        id_number: idNumber.trim() || null,
        date_of_birth: dateOfBirth || null,
        emergency_contact_name: emergencyName.trim() || null,
        emergency_contact_phone: emergencyPhone.trim() || null,
      });
      setCompleted(true);
      router.replace("/account?onboarding=pending");
    } catch (caught) {
      // The shared mutator rejects a plain { status, message, data } object,
      // not an AxiosError, so read the status from either shape.
      const status = axios.isAxiosError(caught)
        ? caught.response?.status
        : (caught as { status?: number }).status;
      setError(
        status === 409
          ? t("linkExpiredError")
          : status === 403
            ? t("wrongEmailError")
            : t("submitFailedError"),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-slate-900">
      <PublicSiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <p className="text-sm font-semibold tracking-[0.16em] text-[#b85e15] uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">{t("intro")}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3" aria-label={t("stepsAria")}>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <CheckCircle2 className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">{t("step1")}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <FileCheck2 className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">{t("step2")}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <ShieldCheck className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">{t("step3")}</p>
          </div>
        </div>
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>{t("cardTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {!/^[A-Za-z0-9_-]{43}$/.test(token) ? (
              <p role="alert" className="text-sm text-red-700">
                {t("invalidLink")}
              </p>
            ) : !isHydrated ? (
              <p role="status" className="text-sm text-slate-600">
                {t("checkingSession")}
              </p>
            ) : !isAuthenticated ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">{t("loginPrompt")}</p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() =>
                      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`)
                    }
                  >
                    {t("login")}
                  </Button>
                  <Link
                    href={`/register?returnTo=${encodeURIComponent(returnTo)}`}
                    className="inline-flex items-center rounded-md border border-slate-300 px-4 text-sm font-medium"
                  >
                    {t("register")}
                  </Link>
                </div>
              </div>
            ) : completed ? (
              <p role="status" className="text-sm text-green-700">
                {t("completed")}
              </p>
            ) : (
              <form onSubmit={(event) => void submit(event)} className="space-y-5">
                <p className="text-sm text-slate-600">
                  {t.rich("accountNotice", {
                    email: user?.email ?? "",
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label={t("fullNameLabel")}
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      maxLength={200}
                      required
                      autoComplete="name"
                    />
                  </div>
                  <Input
                    label={t("phoneLabel")}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    maxLength={25}
                    autoComplete="tel"
                  />
                  <Input
                    label={t("idLabel")}
                    value={idNumber}
                    onChange={(event) => setIdNumber(event.target.value)}
                    maxLength={50}
                  />
                  <Input
                    label={t("dobLabel")}
                    type="date"
                    value={dateOfBirth}
                    onChange={(event) => setDateOfBirth(event.target.value)}
                  />
                  <Input
                    label={t("emergencyNameLabel")}
                    value={emergencyName}
                    onChange={(event) => setEmergencyName(event.target.value)}
                    maxLength={200}
                  />
                  <Input
                    label={t("emergencyPhoneLabel")}
                    value={emergencyPhone}
                    onChange={(event) => setEmergencyPhone(event.target.value)}
                    maxLength={25}
                  />
                </div>
                <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-4"
                  />
                  <span>{t("consentLabel")}</span>
                </label>
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <Button type="submit" loading={saving} disabled={!consent || saving}>
                  {t("submit")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
