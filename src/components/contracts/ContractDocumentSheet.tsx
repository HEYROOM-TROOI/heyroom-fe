"use client";

import { Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { PostContent } from "@/components/public-site/PostContent";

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
  };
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
}: ContractDocumentSheetProps) {
  const t = useTranslations("contracts.contracts");
  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 18mm 16mm; }`}</style>
      <div className="mx-auto mb-4 flex max-w-[210mm] justify-end px-4 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0e2f59]"
        >
          <Printer className="h-4 w-4" aria-hidden />
          {t("document.print")}
        </button>
      </div>
      <article className="mx-auto max-w-[210mm] bg-white px-[16mm] py-[18mm] font-serif text-[15px] leading-7 text-slate-900 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        <header className="text-center">
          <p className="font-bold uppercase">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
          <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
          <p aria-hidden className="mx-auto mt-1 w-40 border-b border-slate-900" />
          <h1 className="mt-8 text-xl font-bold uppercase">{title}</h1>
          {contractNumber ? <p className="mt-1 italic">Số: {contractNumber}</p> : null}
        </header>
        <div className="mt-6 text-justify [&_div]:gap-3 [&_div]:text-[15px] [&_div]:leading-7 [&_div]:text-slate-900 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:text-base [&_h3]:text-slate-900 [&_li]:break-inside-avoid [&_ul]:gap-1">
          <PostContent content={content} />
        </div>
        {placeAndDate ? <p className="mt-8 text-right italic">{placeAndDate}</p> : null}
        <div className="mt-6 grid break-inside-avoid grid-cols-2 gap-8 text-center">
          {[
            [signatures.left, signatures.leftName],
            [signatures.right, signatures.rightName],
          ].map(([label, name]) => (
            <div key={label}>
              <p className="font-bold">{label}</p>
              <p className="text-sm italic">{t("document.signHint")}</p>
              <p className="mt-24 font-semibold">{name ?? ""}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
