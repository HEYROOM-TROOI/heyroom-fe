"use client";

import { Download, Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { PostContent } from "@/components/public-site/PostContent";
import { useFormat } from "@/lib/i18n/use-format";

export interface ContractDocumentSheetProps {
  title: string;
  contractNumber?: string | null;
  placeAndDate?: string | null;
  content: string;
  signatures: {
    left: string;
    right: string;
    leftName?: string | null;
    rightName?: string | null;
    leftImage?: string | null;
    rightImage?: string | null;
    leftSignedAt?: string | null;
    rightSignedAt?: string | null;
  };
  /** In-app signed documents: SHA-256 of the signed text, printed as evidence. */
  documentSha256?: string | null;
  /** Hide the print toolbar (e.g. the signing page has its own actions). */
  hideToolbar?: boolean;
}

/**
 * A4 printable contract: national motto, title, body (Markdown-lite rendered by
 * the same escaped renderer as editorial posts) and a two-party signature block.
 * "In / Lưu PDF" uses the browser print dialog, so no PDF library is shipped.
 */
export function ContractDocumentSheet({
  title,
  contractNumber,
  placeAndDate,
  content,
  signatures,
  documentSha256,
  hideToolbar = false,
}: ContractDocumentSheetProps) {
  const t = useTranslations("contracts.contracts");
  const fmt = useFormat();
  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 18mm 16mm; }`}</style>
      <div
        className={`mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-end gap-3 px-4 print:hidden ${hideToolbar ? "hidden" : ""}`}
      >
        <p className="text-xs text-slate-500">{t("document.downloadHint")}</p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0e2f59]"
        >
          <Printer className="h-4 w-4" aria-hidden />
          {t("document.print")}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-[#123b70] bg-white px-4 py-2 text-sm font-semibold text-[#123b70] hover:bg-[#edf3fb]"
        >
          <Download className="h-4 w-4" aria-hidden />
          {t("document.download")}
        </button>
      </div>
      <article
        // Georgia (first in Tailwind's font-serif) lacks Vietnamese glyphs such as ố/ồ/ề.
        style={{ fontFamily: '"Times New Roman", Times, "Noto Serif", serif' }}
        className="mx-auto max-w-[210mm] bg-white px-5 py-8 text-[15px] leading-7 text-slate-900 shadow-sm sm:px-[16mm] sm:py-[18mm] print:max-w-none print:p-0 print:shadow-none"
      >
        <header className="text-center">
          <p className="font-bold uppercase">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
          <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
          <p aria-hidden className="mx-auto mt-1 w-40 border-b border-slate-900" />
          <h1 data-rumi="sign-read" className="mt-8 text-xl font-bold uppercase">
            {title}
          </h1>
          {contractNumber ? <p className="mt-1 italic">Số: {contractNumber}</p> : null}
        </header>
        <div className="mt-6 text-justify [&_div]:gap-3 [&_div]:text-[15px] [&_div]:leading-7 [&_div]:text-slate-900 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:text-base [&_h3]:text-slate-900 [&_li]:break-inside-avoid [&_ul]:gap-1">
          <PostContent content={content} />
        </div>
        {placeAndDate ? <p className="mt-8 text-right italic">{placeAndDate}</p> : null}
        <div className="mt-6 grid break-inside-avoid grid-cols-2 gap-8 text-center">
          {[
            [
              signatures.left,
              signatures.leftName,
              signatures.leftImage,
              signatures.leftSignedAt,
            ],
            [
              signatures.right,
              signatures.rightName,
              signatures.rightImage,
              signatures.rightSignedAt,
            ],
          ].map(([label, name, image, signedAt]) => (
            <div key={label}>
              <p className="font-bold">{label}</p>
              <p className="text-sm italic">{t("document.signHint")}</p>
              {image ? (
                <img
                  src={image}
                  alt={t("document.signatureAlt", { name: name ?? "" })}
                  className="mx-auto mt-2 h-20 max-w-full object-contain"
                />
              ) : (
                <div className="mt-24" />
              )}
              <p className="font-semibold">{name ?? ""}</p>
              {signedAt ? (
                <p className="text-xs text-slate-600">
                  {t("document.signedAt", { time: fmt.dateTime(signedAt) })}
                </p>
              ) : null}
            </div>
          ))}
        </div>
        {documentSha256 ? (
          <p className="mt-8 border-t border-slate-300 pt-2 text-[11px] leading-5 break-all text-slate-500">
            {t("document.evidence", { hash: documentSha256 })}
          </p>
        ) : null}
      </article>
    </div>
  );
}
