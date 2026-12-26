"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** Shown when HeyRoom's server cannot be reached; tries again by itself once the phone is back online. */
export function ConnectionLost({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("pwa.connection");
  useEffect(() => {
    window.addEventListener("online", onRetry);
    return () => window.removeEventListener("online", onRetry);
  }, [onRetry]);

  return (
    <main
      role="alert"
      data-holds-invite
      className="flex min-h-dvh flex-col items-center justify-center bg-[#fbfaf7] p-6 text-center"
    >
      <Image src="/pwa/rumi-offline.webp" alt="" width={160} height={153} />
      <h1 className="mt-5 text-xl font-semibold text-[#152b43]">{t("title")}</h1>
      <p className="mt-1.5 max-w-xs text-slate-600">{t("body")}</p>
      <Button className="mt-6 bg-[#123b70] hover:bg-[#0d2f5b]" size="lg" onClick={onRetry}>
        {t("retry")}
      </Button>
    </main>
  );
}
