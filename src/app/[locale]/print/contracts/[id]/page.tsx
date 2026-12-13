"use client";

import { use } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";
import { useRouter } from "@/i18n/navigation";
import { useContractDocument } from "@/lib/api/contracts";
import { useAuthStore } from "@/lib/stores";

export default function ContractPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const templateId = useSearchParams().get("template");
  const router = useRouter();
  const t = useTranslations("contracts.contracts");
  const user = useAuthStore((state) => state.user);
  const roles = user?.roles ?? [];
  const canManage = roles.includes("owner") || roles.includes("admin");
  const document = useContractDocument(id, templateId);
  // Owners can print the library's annexes (handover, extension, termination…) for this contract.
  const annexes = (
    useGetContractTypes(
      { page: 1, pageSize: 100 },
      { query: { enabled: canManage, staleTime: 300_000 } },
    ).data?.data?.rows ?? []
  ).filter(
    (type) =>
      type.template && (type.default_rules as { kind?: string } | null)?.kind === "ANNEX",
  );
  const data = document.data?.data;

  if (document.isLoading)
    return <p className="p-10 text-center text-slate-500">{t("document.loading")}</p>;
  if (!data)
    return <p className="p-10 text-center text-rose-600">{t("document.unavailable")}</p>;
  return (
    <>
      {annexes.length > 0 && (
        <div className="bg-slate-100 pt-6 print:hidden">
          <label className="mx-auto flex max-w-[210mm] items-center gap-3 px-4 text-sm font-medium text-slate-700">
            {t("document.switchTemplate")}
            <select
              value={templateId ?? ""}
              onChange={(event) =>
                router.replace(
                  event.target.value
                    ? `/print/contracts/${id}?template=${event.target.value}`
                    : `/print/contracts/${id}`,
                )
              }
              className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3"
            >
              <option value="">{t("document.mainContract")}</option>
              {annexes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name_vi}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <ContractDocumentSheet
        title={data.title}
        contractNumber={data.kind === "CONTRACT" ? data.contract_number : null}
        placeAndDate={data.place_and_date}
        content={data.content}
        signatures={{
          left: data.signatures.left,
          right: data.signatures.right,
          leftName: data.signatures.left_name,
          rightName: data.signatures.right_name,
          leftImage: data.signatures.left_image,
          rightImage: data.signatures.right_image,
          leftSignedAt: data.signatures.left_signed_at,
          rightSignedAt: data.signatures.right_signed_at,
        }}
        documentSha256={data.signatures.right_signed_at ? data.document_sha256 : null}
      />
    </>
  );
}
