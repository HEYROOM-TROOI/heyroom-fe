"use client";

import { useState } from "react";
import { AlertTriangle, PenLine } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SignaturePad } from "@/components/contracts/SignaturePad";
import { Link } from "@/i18n/navigation";
import { useLegalProfile } from "@/lib/api/profile";

/**
 * "Ký điện tử trên HeyRoom": checks the signer's legal profile, offers the saved
 * signature or a fresh drawing, and requires explicit consent before signing.
 * `onConfirm(undefined)` means "use my saved signature".
 */
export function SignatureCapture({
  returnTo,
  confirmLabel,
  pending,
  disabled = false,
  onConfirm,
}: {
  returnTo: string;
  confirmLabel: string;
  pending: boolean;
  disabled?: boolean;
  onConfirm: (signatureImage?: string) => void;
}) {
  const t = useTranslations("contracts.contracts.esign");
  const tf = useTranslations("account.legal.fields");
  const legal = useLegalProfile();
  const profile = legal.data?.data;
  const [useSaved, setUseSaved] = useState(true);
  const [drawn, setDrawn] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const legalHref = `/account/legal?returnTo=${encodeURIComponent(returnTo)}`;

  if (legal.isLoading) return <div className="h-40 animate-pulse rounded-xl bg-slate-100" />;
  if (!profile?.complete) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
      >
        <p className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="size-4" aria-hidden /> {t("profileIncompleteTitle")}
        </p>
        <p className="mt-1 leading-6">
          {t("profileIncompleteDescription", {
            fields: (profile?.missing_fields ?? []).map((field) => tf(field)).join(", "),
          })}
        </p>
        <Link
          href={legalHref}
          className="mt-3 inline-flex rounded-full bg-[#123b70] px-4 py-2 font-semibold text-white hover:bg-[#0d2f5b]"
        >
          {t("completeProfile")}
        </Link>
      </div>
    );
  }

  const saved = useSaved ? profile.signature_image : null;
  return (
    <div className="space-y-4">
      {saved ? (
        <div>
          <p className="text-sm font-medium text-slate-700">{t("savedSignature")}</p>
          <div className="mt-2 flex h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
            {/* Data URL from our own API (PNG validated server-side). */}
            <img src={saved} alt={t("savedSignatureAlt")} className="max-h-36 max-w-full" />
          </div>
          <button
            type="button"
            onClick={() => setUseSaved(false)}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#123b70] hover:text-[#b85e15]"
          >
            <PenLine className="size-4" aria-hidden /> {t("drawNew")}
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm font-medium text-slate-700">{t("drawTitle")}</p>
          <p className="mb-2 text-xs text-slate-500">{t("drawSaveNote")}</p>
          <SignaturePad onChange={setDrawn} />
        </div>
      )}
      <label className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-[#123b70]"
        />
        {t("consent")}
      </label>
      <Button
        type="button"
        className="w-full rounded-full sm:w-auto"
        disabled={disabled || pending || !consent || (!saved && !drawn)}
        onClick={() => onConfirm(saved ? undefined : drawn!)}
        leftIcon={<PenLine className="size-4" />}
      >
        {pending ? t("signing") : confirmLabel}
      </Button>
    </div>
  );
}
