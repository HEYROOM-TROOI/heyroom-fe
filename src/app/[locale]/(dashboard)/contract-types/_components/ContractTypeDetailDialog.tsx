"use client";

import { X, FileText, Languages, AlignLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { useGetContractTypeById } from "@/api/endpoints/contract-types";

interface ContractTypeDetailDialogProps {
  contractTypeId: string;
  onClose: () => void;
  canEdit: boolean;
  onEdit: () => void;
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 text-gray-400" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value || "-"}</p>
      </div>
    </div>
  );
}

export function ContractTypeDetailDialog({
  contractTypeId,
  onClose,
  canEdit,
  onEdit,
}: ContractTypeDetailDialogProps) {
  const t = useTranslations("contracts");
  const locale = useLocale();
  const { data, isLoading } = useGetContractTypeById(contractTypeId);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="relative w-full max-w-2xl rounded-lg bg-white p-6">
          <Spinner />
        </div>
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-2xl rounded-lg bg-white p-6">
          <p className="text-center text-sm text-gray-500">
            {t("contractTypes.detailDialog.notFound")}
          </p>
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={onClose}>
              {t("contractTypes.detailDialog.close")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const contractType = data.data;
  // BE stores localized names as data fields — pick by page locale with a VI fallback.
  const displayName =
    locale === "vi" ? contractType.name_vi : contractType.name_en || contractType.name_vi;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white max-sm:max-h-full max-sm:overflow-y-auto">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{displayName}</h2>
            <p className="text-sm text-gray-500">{contractType.code}</p>
          </div>
          <div className="flex items-center gap-2">
            {canEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                {t("contractTypes.detailDialog.edit")}
              </Button>
            )}
            <button onClick={onClose} className="rounded-md p-2 hover:bg-gray-100">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("contractTypes.detailDialog.title")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoRow
                  icon={FileText}
                  label={t("contractTypes.detailDialog.code")}
                  value={contractType.code}
                />
                <InfoRow
                  icon={Languages}
                  label={t("contractTypes.detailDialog.nameVi")}
                  value={contractType.name_vi}
                />
                <InfoRow
                  icon={Languages}
                  label={t("contractTypes.detailDialog.nameEn")}
                  value={contractType.name_en}
                />
                <InfoRow
                  icon={AlignLeft}
                  label={t("contractTypes.detailDialog.description")}
                  value={contractType.description}
                />
              </div>
              {contractType.template ? (
                <Link
                  href={`/print/contract-types/${contractType.id}`}
                  target="_blank"
                  className="mt-4 inline-flex rounded-lg bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0e2f59]"
                >
                  {t("contractTypes.detailDialog.previewTemplate")}
                </Link>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  {t("contractTypes.detailDialog.noTemplate")}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
