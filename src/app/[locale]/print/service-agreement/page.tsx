"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";
import { getServiceAgreement } from "@/lib/api/owner-applications";

/** HeyRoom service agreement, A4 print/save-as-PDF. `?application=` lets an admin open any (audited). */
function ServiceAgreementPrint() {
  const t = useTranslations("contracts.contracts");
  const applicationId = useSearchParams().get("application") ?? undefined;
  const query = useQuery({
    queryKey: ["service-agreement-print", applicationId],
    queryFn: () => getServiceAgreement(applicationId),
  });
  const doc = query.data?.data;
  if (query.isLoading)
    return <p className="p-10 text-center text-slate-500">{t("document.loading")}</p>;
  if (!doc)
    return <p className="p-10 text-center text-rose-600">{t("document.unavailable")}</p>;
  return (
    <ContractDocumentSheet
      title={doc.title}
      contractNumber={doc.agreement_number}
      placeAndDate={doc.place_and_date}
      content={doc.content}
      signatures={{
        left: doc.signatures.left,
        right: doc.signatures.right,
        leftName: doc.signatures.left_name,
        rightName: doc.signatures.right_name,
        leftImage: doc.signatures.left_image,
        rightImage: doc.signatures.right_image,
        leftSignedAt: doc.signatures.left_signed_at,
        rightSignedAt: doc.signatures.right_signed_at,
      }}
      documentSha256={doc.owner_signed_at ? doc.document_sha256 : null}
    />
  );
}

export default function ServiceAgreementPrintPage() {
  return (
    <Suspense>
      <ServiceAgreementPrint />
    </Suspense>
  );
}
