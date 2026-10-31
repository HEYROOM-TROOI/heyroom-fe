"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Building2, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import { Link, useRouter } from "@/i18n/navigation";
import {
  getMyOwnerApplication,
  submitOwnerApplication,
  type OwnerApplication,
} from "@/lib/api/owner-applications";

export default function OwnerApplicationPage() {
  const router = useRouter();
  const t = useTranslations("public.ownerApplication");
  const fmt = useFormat();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [application, setApplication] = useState<OwnerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [propertyCount, setPropertyCount] = useState("");
  const [message, setMessage] = useState("");
  const ownerEnabled = user?.dashboardCapabilities?.includes("owner") ?? false;

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/owner-application")}`);
      return;
    }
    let active = true;
    void getMyOwnerApplication()
      .then((response) => {
        if (active) setApplication(response.data ?? null);
      })
      .catch((error) => toast.apiError(error, t("loadError")))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [isAuthenticated, isHydrated, router, t]);

  const phoneValue = phone ?? user?.phone ?? "";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await submitOwnerApplication({
        contact_phone: phoneValue.trim(),
        city: city.trim() || null,
        property_count: propertyCount ? Number(propertyCount) : null,
        message: message.trim() || null,
      });
      if (response.data) setApplication(response.data);
      toast.success(t("submitSuccess"));
    } catch (error) {
      toast.apiError(error, t("submitError"));
    } finally {
      setSubmitting(false);
    }
  };

  const canApply =
    !ownerEnabled && (!application || ["REJECTED", "WITHDRAWN"].includes(application.status));

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" />
          {t("backToAccount")}
        </Link>
        <div className="mt-8 rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-9">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#f8eee2] text-[#a44e13]">
            <Building2 className="size-6" />
          </div>
          <p className="mt-6 text-xs font-bold tracking-[.18em] text-[#a44e13]">
            HEYROOM PARTNER
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="mt-3 leading-7 text-slate-600">{t("intro")}</p>

          {loading ? (
            <div className="mt-8 h-24 animate-pulse rounded-2xl bg-slate-100" />
          ) : ownerEnabled ? (
            <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <CheckCircle2 className="size-5 text-emerald-700" />
              <p className="mt-3 font-semibold text-emerald-900">{t("alreadyOwner")}</p>
              <Link href="/dashboard/owner" className="mt-4 inline-flex">
                <Button>{t("goOwnerDashboard")}</Button>
              </Link>
            </div>
          ) : application?.status === "PENDING" ? (
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <Clock3 className="size-5 text-amber-700" />
              <p className="mt-3 font-semibold text-amber-950">{t("pendingTitle")}</p>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                {t("pendingBody", { date: fmt.date(application.created_at) })}
              </p>
            </div>
          ) : application?.status === "APPROVED" ? (
            <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <CheckCircle2 className="size-5 text-emerald-700" />
              <p className="mt-3 font-semibold text-emerald-900">{t("approvedTitle")}</p>
              <Link href="/dashboard/owner" className="mt-4 inline-flex">
                <Button>{t("goOwnerDashboard")}</Button>
              </Link>
            </div>
          ) : (
            <>
              {application?.status === "REJECTED" && (
                <div className="mt-7 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                  {application.review_note
                    ? t("rejectedWithNote", { note: application.review_note })
                    : t("rejectedNoNote")}
                </div>
              )}
              {canApply && (
                <form onSubmit={(event) => void submit(event)} className="mt-8 space-y-5">
                  <Input
                    label={t("phoneLabel")}
                    type="tel"
                    value={phoneValue}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                    minLength={8}
                    maxLength={25}
                    placeholder="09xx xxx xxx"
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label={t("cityLabel")}
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      maxLength={100}
                      placeholder={t("cityPlaceholder")}
                    />
                    <Input
                      label={t("propertyCountLabel")}
                      type="number"
                      min={1}
                      max={10000}
                      value={propertyCount}
                      onChange={(event) => setPropertyCount(event.target.value)}
                      placeholder={t("propertyCountPlaceholder")}
                    />
                  </div>
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    {t("messageLabel")}
                    <Textarea
                      rows={4}
                      maxLength={3000}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder={t("messagePlaceholder")}
                    />
                  </label>
                  <div className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" />
                    <p>{t("reviewNote")}</p>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? t("submitting") : t("submit")}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
