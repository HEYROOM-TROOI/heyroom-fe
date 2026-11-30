"use client";

import { useTranslations } from "next-intl";

export function UnavailableBadge({ tone = "light" }: { tone?: "light" | "dark" }) {
  const t = useTranslations("navigation.unavailable");
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
        tone === "dark" ? "text-red-300" : "text-red-700"
      }`}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-red-500" />
      {t("label")}
    </span>
  );
}
