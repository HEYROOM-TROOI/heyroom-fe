"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";

export function UnavailableFeaturePage({ feature }: { feature: string }) {
  const t = useTranslations("navigation.unavailable");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role ?? "tenant";

  return (
    <section
      role="status"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center md:p-12"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <div className="mt-5 flex items-center justify-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {t(`features.${feature}`)}
        </h1>
        <UnavailableBadge />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{t(`reasons.${feature}`)}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        <span className="font-semibold text-slate-800">{t("conditionTitle")}:</span>{" "}
        {t(`conditions.${feature}`)}
      </p>
      <Link
        href={workspaceHref(role, "/dashboard")}
        className="mt-6 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
        style={{ background: "var(--primary)" }}
      >
        {t("backToDashboard")}
      </Link>
    </section>
  );
}
