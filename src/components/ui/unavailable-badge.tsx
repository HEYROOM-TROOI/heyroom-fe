"use client";

import { useTranslations } from "next-intl";

export function UnavailableBadge() {
  const t = useTranslations("navigation.unavailable");
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
      <span aria-hidden="true" className="size-2 rounded-full bg-red-600" />
      {t("label")}
    </span>
  );
}
