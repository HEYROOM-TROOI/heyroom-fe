"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Loader2, Save, ScanLine, ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { SignaturePad } from "@/components/contracts/SignaturePad";
import { IdCardScanner } from "@/components/account/IdCardScanner";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { compressPhoto } from "@/lib/identity/decode-qr";
import type { CccdData } from "@/lib/identity/cccd";
import { Link, useRouter } from "@/i18n/navigation";
import {
  LEGAL_PROFILE_QUERY_KEY,
  updateLegalProfile,
  useLegalProfile,
  type LegalGender,
} from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { vietnamDateString } from "@/lib/i18n/format";
import { toast } from "@/lib/utils/toast";

/** Same-origin path only; anything else falls back to the account page. */
function safeReturnTo(value: string | null): string | null {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

interface FormValues {
  full_name: string;
  date_of_birth: string;
  gender: LegalGender;
  id_number: string;
  id_issued_date: string;
  id_issued_place: string;
  permanent_address: string;
  phone: string;
}

export default function LegalProfilePage() {
  // useSearchParams (returnTo) needs a Suspense boundary on a prerendered page.
  return (
    <Suspense fallback={null}>
      <LegalProfileContent />
    </Suspense>
  );
}

function LegalProfileContent() {
  const t = useTranslations("account.legal");
  const router = useRouter();
  const queryClient = useQueryClient();
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const legal = useLegalProfile(isHydrated && isAuthenticated);
  const profile = legal.data?.data;
  // undefined = keep the saved signature, null = remove it, string = new drawing.
  const [signature, setSignature] = useState<string | null | undefined>(undefined);
  const [redraw, setRedraw] = useState(false);
  const [scanning, setScanning] = useState<boolean | null>(null);
  const [uploadingId, setUploadingId] = useState(false);
  const [idImages, setIdImages] = useState<{
    front: string;
    back: string;
    source: "QR_SCAN" | "MANUAL";
  } | null>(null);
  const today = vietnamDateString();
  const hasIdImages = Boolean(
    idImages || (profile?.id_front_file_id && profile.id_back_file_id),
  );
  // Open the scanner first for accounts that have never declared their identity.
  const showScanner =
    scanning ?? (profile ? !profile.saved && !profile.id_front_file_id : false);

  const schema = useMemo(
    () =>
      z
        .object({
          full_name: z.string().trim().min(2, t("errors.required")).max(150),
          date_of_birth: z
            .string()
            .min(1, t("errors.required"))
            .refine((value) => value <= today, t("errors.futureDate")),
          gender: z.enum(["MALE", "FEMALE", "OTHER"], { message: t("errors.required") }),
          id_number: z
            .string()
            .trim()
            .regex(/^[A-Za-z0-9]{6,20}$/, t("errors.idNumber")),
          id_issued_date: z
            .string()
            .min(1, t("errors.required"))
            .refine((value) => value <= today, t("errors.futureDate")),
          id_issued_place: z.string().trim().min(2, t("errors.required")).max(255),
          permanent_address: z.string().trim().min(5, t("errors.address")).max(500),
          phone: z
            .string()
            .trim()
            .regex(/^\+?[0-9 .-]{8,20}$/, t("errors.phone")),
        })
        .refine((value) => value.id_issued_date >= value.date_of_birth, {
          path: ["id_issued_date"],
          message: t("errors.issuedBeforeBirth"),
        }),
    [t, today],
  );
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/legal")}`);
  }, [isAuthenticated, isHydrated, router]);

  useEffect(() => {
    // A background refetch must not wipe what the user scanned or typed.
    if (!profile || form.formState.isDirty) return;
    form.reset({
      full_name: profile.full_name ?? "",
      date_of_birth: profile.date_of_birth ?? "",
      gender: profile.gender ?? ("" as LegalGender),
      id_number: profile.id_number ?? "",
      id_issued_date: profile.id_issued_date ?? "",
      id_issued_place: profile.id_issued_place ?? "",
      permanent_address: profile.permanent_address ?? "",
      phone: profile.phone ?? "",
    });
  }, [profile, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateLegalProfile({
        ...values,
        ...(signature !== undefined ? { signature_image: signature } : {}),
        ...(idImages
          ? {
              id_front_file_id: idImages.front,
              id_back_file_id: idImages.back,
              id_source: idImages.source,
            }
          : {}),
      });
      await queryClient.invalidateQueries({ queryKey: LEGAL_PROFILE_QUERY_KEY });
      // Rental processes show the tenant's legal-profile status.
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/rentals"] });
      toast.success(t("saved"));
      setSignature(undefined);
      setRedraw(false);
      setIdImages(null);
      if (returnTo) router.push(returnTo);
    } catch (error) {
      toast.apiError(error, t("saveError"));
    }
  });

  const applyScan = async ({
    front,
    back,
    data,
  }: {
    front: File;
    back: File;
    data: CccdData | null;
  }) => {
    setScanning(false);
    setUploadingId(true);
    try {
      const files = await Promise.all([compressPhoto(front), compressPhoto(back)]);
      const uploaded = await uploadMultipleFiles({ files, title: "CCCD" });
      const [frontId, backId] = [uploaded.data?.[0]?.id, uploaded.data?.[1]?.id];
      if (!frontId || !backId) throw new Error("upload");
      setIdImages({ front: frontId, back: backId, source: data ? "QR_SCAN" : "MANUAL" });
      if (data) {
        for (const [key, value] of Object.entries(data))
          form.setValue(key as keyof FormValues, value as never, {
            shouldDirty: true,
            shouldValidate: true,
          });
        toast.success(t("scan.filledToast"));
      } else toast.info(t("scan.savedNoQrToast"));
    } catch (error) {
      toast.apiError(error, t("scan.uploadError"));
    } finally {
      setUploadingId(false);
    }
  };

  const savedSignature =
    !redraw && signature === undefined ? (profile?.signature_image ?? null) : null;
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href={returnTo ?? "/account"}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" /> {returnTo ? t("back") : t("backToAccount")}
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{t("subtitle")}</p>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#edf3fb] p-4 text-sm leading-6 text-[#123b70]">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("privacyNote")}
        </p>

        {legal.isLoading ? (
          <div className="mt-8 h-96 animate-pulse rounded-3xl bg-[#eee8de]" />
        ) : (
          <form
            onSubmit={(event) => void onSubmit(event)}
            className="mt-8 space-y-6 rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-8"
            noValidate
          >
            <section data-rumi="legal-scan" aria-labelledby="scan-title" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="scan-title" className="font-semibold">
                    {t("scan.title")}
                  </h2>
                  <p className="text-sm text-slate-600">{t("scan.subtitle")}</p>
                </div>
                {!showScanner && (
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setScanning(true)}
                    leftIcon={<ScanLine className="size-4" />}
                  >
                    {hasIdImages ? t("scan.rescan") : t("scan.open")}
                  </Button>
                )}
              </div>
              {showScanner ? (
                <IdCardScanner
                  onComplete={(result) => void applyScan(result)}
                  onCancel={() => setScanning(false)}
                />
              ) : uploadingId ? (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="size-4 animate-spin" aria-hidden /> {t("scan.uploading")}
                </p>
              ) : hasIdImages ? (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  <CheckCircle2 className="size-4" aria-hidden />
                  {idImages ? t("scan.readyToSave") : t("scan.saved")}
                </p>
              ) : null}
            </section>
            <div data-rumi="legal-fields" className="border-t border-slate-100 pt-6">
              <h2 className="font-semibold">{t("manualTitle")}</h2>
              <p className="text-sm text-slate-600">{t("manualSubtitle")}</p>
            </div>
            {profile && !profile.saved ? (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                {t("prefillNote")}
              </p>
            ) : null}
            <Input
              id="legal-full-name"
              label={`${t("fields.full_name")} *`}
              autoComplete="name"
              error={errors.full_name?.message}
              {...form.register("full_name")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="legal-dob"
                type="date"
                max={today}
                label={`${t("fields.date_of_birth")} *`}
                error={errors.date_of_birth?.message}
                {...form.register("date_of_birth")}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="legal-gender"
                  className="text-sm font-medium text-[var(--text-secondary)]"
                >
                  {t("fields.gender")} <span className="text-red-500">*</span>
                </label>
                <select
                  id="legal-gender"
                  {...form.register("gender")}
                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  aria-invalid={Boolean(errors.gender)}
                >
                  <option value="">{t("genderPlaceholder")}</option>
                  <option value="MALE">{t("gender.MALE")}</option>
                  <option value="FEMALE">{t("gender.FEMALE")}</option>
                  <option value="OTHER">{t("gender.OTHER")}</option>
                </select>
                {errors.gender ? (
                  <p className="text-xs text-red-500">{errors.gender.message}</p>
                ) : null}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="legal-id-number"
                label={`${t("fields.id_number")} *`}
                autoComplete="off"
                error={errors.id_number?.message}
                {...form.register("id_number")}
              />
              <Input
                id="legal-id-issued-date"
                type="date"
                max={today}
                label={`${t("fields.id_issued_date")} *`}
                error={errors.id_issued_date?.message}
                {...form.register("id_issued_date")}
              />
            </div>
            <Input
              id="legal-id-issued-place"
              label={`${t("fields.id_issued_place")} *`}
              placeholder={t("issuedPlacePlaceholder")}
              error={errors.id_issued_place?.message}
              {...form.register("id_issued_place")}
            />
            <Input
              id="legal-address"
              label={`${t("fields.permanent_address")} *`}
              autoComplete="street-address"
              error={errors.permanent_address?.message}
              {...form.register("permanent_address")}
            />
            <Input
              id="legal-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              label={`${t("fields.phone")} *`}
              error={errors.phone?.message}
              {...form.register("phone")}
            />

            <section data-rumi="legal-signature" className="border-t border-slate-100 pt-6">
              <h2 className="font-semibold">{t("signatureTitle")}</h2>
              <p className="mt-1 text-sm text-slate-600">{t("signatureDescription")}</p>
              <div className="mt-3">
                {savedSignature ? (
                  <div>
                    <div className="flex h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
                      <img
                        src={savedSignature}
                        alt={t("signatureAlt")}
                        className="max-h-36 max-w-full"
                      />
                    </div>
                    <div className="mt-2 flex gap-4 text-sm font-medium">
                      <button
                        type="button"
                        className="text-[#123b70] hover:text-[#b85e15]"
                        onClick={() => setRedraw(true)}
                      >
                        {t("redraw")}
                      </button>
                      <button
                        type="button"
                        className="text-rose-700 hover:text-rose-900"
                        onClick={() => setSignature(null)}
                      >
                        {t("removeSignature")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <SignaturePad
                    onChange={(image) =>
                      setSignature(
                        image ?? (profile?.signature_image && !redraw ? null : undefined),
                      )
                    }
                  />
                )}
              </div>
            </section>

            <div className="flex justify-end">
              <Button
                type="submit"
                data-rumi="legal-save"
                disabled={isSubmitting || uploadingId}
                leftIcon={<Save className="size-4" />}
              >
                {isSubmitting ? t("saving") : returnTo ? t("saveAndContinue") : t("save")}
              </Button>
            </div>
          </form>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
