"use client";

import { ArrowRight, CheckCircle2, FileSignature } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLegalProfile, type LegalProfile } from "@/lib/api/profile";
import { useFormat } from "@/lib/i18n/use-format";

/** Everything a contract needs from a person; the server lists the ones still empty in `missing_fields`. */
const REQUIRED_COUNT = 8;

/** First thing on the profile page: loud while the legal details are missing, quiet once they are done. */
export function LegalStatusCard({ enabled }: { enabled: boolean }) {
  const query = useLegalProfile(enabled);
  const legal = query.data?.data;
  if (query.isLoading)
    return <div className="h-44 animate-pulse rounded-2xl bg-[#eee8de]" aria-hidden />;
  if (!legal) return null;
  return legal.complete ? <Complete legal={legal} /> : <Incomplete legal={legal} />;
}

function Incomplete({ legal }: { legal: LegalProfile }) {
  const t = useTranslations("account.legalCard");
  const field = useTranslations("account.legal.fields");
  const done = Math.max(0, REQUIRED_COUNT - legal.missing_fields.length);
  return (
    <section
      aria-labelledby="legal-card-title"
      className="rounded-2xl bg-[#123b70] p-6 text-white sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-md bg-white/10 sm:flex">
          <FileSignature className="size-5 text-[#f6a12d]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="legal-card-title" className="text-xl font-semibold text-balance">
            {t("todoTitle")}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
            {t("todoDescription")}
          </p>

          <div className="mt-5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden>
              <div
                className="h-full rounded-full bg-[#f6a12d]"
                style={{ width: `${(done / REQUIRED_COUNT) * 100}%` }}
              />
            </div>
            <p className="text-sm font-semibold tabular-nums">
              {t("progress", { done, total: REQUIRED_COUNT })}
            </p>
          </div>
          <p className="mt-3 text-sm leading-6 text-white/80">
            {t("missing")}{" "}
            <span className="text-white">
              {legal.missing_fields.map((key) => field(key)).join(", ")}
            </span>
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link
              href="/account/legal"
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-5 text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#fbefe4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t(legal.saved ? "todoContinue" : "todoStart")}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <p className="text-sm text-white/80">{t("scanHint")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Complete({ legal }: { legal: LegalProfile }) {
  const t = useTranslations("account.legalCard");
  const fmt = useFormat();
  const facts = [
    { key: "name", value: legal.full_name },
    // The full number stays on the legal page; here the last digits are enough to recognise it.
    { key: "idNumber", value: `•••• ${legal.id_number?.slice(-4) ?? ""}` },
    { key: "signature", value: t(legal.signature_image ? "signatureSaved" : "signatureNone") },
    { key: "updated", value: legal.updated_at ? fmt.date(legal.updated_at) : "—" },
  ];
  return (
    <section
      aria-labelledby="legal-card-title"
      className="rounded-2xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 id="legal-card-title" className="text-lg font-semibold">
          {t("doneTitle")}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="size-3.5" aria-hidden /> {t("doneBadge")}
        </span>
        <Link
          href="/account/legal"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:text-[#b85e15] sm:ml-auto"
        >
          {t("doneCta")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <p className="mt-1 text-sm leading-6 text-slate-600">{t("doneDescription")}</p>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#eee8de] pt-5 md:grid-cols-4">
        {facts.map(({ key, value }) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs text-slate-500">{t(`facts.${key}`)}</dt>
            <dd className="mt-1 text-sm font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
