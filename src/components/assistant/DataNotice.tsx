"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

export const ASSISTANT_NOTICE_KEY = "heyroom.assistant.notice.v1";

export function DataNotice({ onAcknowledge }: { onAcknowledge: () => void }) {
  const t = useTranslations("assistant.notice");
  return (
    <div
      role="note"
      className="border border-[#e8e2d8] bg-[#fffefa] p-5 text-left shadow-[0_12px_32px_-24px_rgba(15,23,42,0.35)]"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#123b70]" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{t("title")}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("body")}</p>
          <button
            type="button"
            onClick={onAcknowledge}
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {t("ack")}
          </button>
        </div>
      </div>
    </div>
  );
}
