"use client";

import { useTranslations } from "next-intl";
import { PenLine } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";

/**
 * Zone 4 sidebar CTA — capability-aware: confirmed owners go to their article
 * composer; everyone else lands on the owner-application flow. The check reads
 * the client auth store exactly like the public header does; the server still
 * enforces authorization on /posts/create.
 */
export function BlogOwnerCta() {
  const t = useTranslations("public.blog");
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const hasOwnerAccess = (
    useAuthStore((state) => state.user?.dashboardCapabilities) ?? []
  ).includes("owner");

  if (!isHydrated) {
    // Render nothing until hydration to avoid a wrong-target flash.
    return null;
  }

  return (
    <Link
      href={hasOwnerAccess ? "/posts/create" : "/owner-application"}
      className="flex items-start gap-3 rounded-xl border border-[#e8e2d8] bg-white p-4 text-sm transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
    >
      <PenLine className="mt-0.5 size-4 shrink-0 text-[#b85e15]" aria-hidden="true" />
      <span>
        <span className="block font-semibold text-slate-900">
          {hasOwnerAccess ? t("ownerCtaConfirmedTitle") : t("ownerCtaTitle")}
        </span>
        <span className="mt-1 block text-slate-600">
          {hasOwnerAccess ? t("ownerCtaConfirmedBody") : t("ownerCtaBody")}
        </span>
      </span>
    </Link>
  );
}
