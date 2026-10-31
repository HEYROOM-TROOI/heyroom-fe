"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  const t = useTranslations("common.notFound");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">{t("title")}</h1>
      <p className="text-sm text-slate-600">{t("description")}</p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-full bg-[#123b70] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#0d2f5b]"
      >
        {t("action")}
      </Link>
    </main>
  );
}
