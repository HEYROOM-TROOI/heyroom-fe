"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useGetContractTypeById } from "@/api/endpoints/contract-types";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";

const BLANK = "……………………";

export default function ContractTemplatePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("contracts.contracts");
  const query = useGetContractTypeById(id);
  const type = query.data?.data;
  const rules = (type?.default_rules ?? {}) as { signatures?: unknown };
  const [left, right] =
    Array.isArray(rules.signatures) && rules.signatures.length === 2
      ? rules.signatures.map(String)
      : ["BÊN CHO THUÊ (Bên A)", "BÊN THUÊ (Bên B)"];

  if (query.isLoading)
    return <p className="p-10 text-center text-slate-500">{t("document.loading")}</p>;
  if (!type?.template)
    return <p className="p-10 text-center text-rose-600">{t("document.unavailable")}</p>;
  return (
    <ContractDocumentSheet
      title={type.name_vi}
      contractNumber={BLANK}
      placeAndDate={`${BLANK}, ngày …… tháng …… năm ……`}
      content={type.template.replace(/\{\{\s*[a-z_.]+\s*\}\}/g, BLANK)}
      signatures={{ left: left!, right: right! }}
    />
  );
}
