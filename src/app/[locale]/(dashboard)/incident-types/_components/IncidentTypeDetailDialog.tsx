"use client";

import { useTranslations } from "next-intl";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui";
import { useGetIncidentTypeById } from "@/api/endpoints/incident-types";
import { useFormat } from "@/lib/i18n/use-format";

interface IncidentTypeDetailDialogProps {
  incidentTypeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IncidentTypeDetailDialog({
  incidentTypeId,
  open,
  onOpenChange,
}: IncidentTypeDetailDialogProps) {
  const t = useTranslations("operations");
  const fmt = useFormat();
  const { data, isLoading } = useGetIncidentTypeById(incidentTypeId, {
    query: {
      enabled: open && !!incidentTypeId,
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t("incidentTypes.detail.title")}
        description={t("incidentTypes.detail.description")}
      >
        {isLoading ? (
          <div className="relative py-12">
            <Spinner />
          </div>
        ) : data?.data ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                {t("incidentTypes.detail.nameLabel")}
              </label>
              <p className="mt-1 text-gray-900">{data.data.name}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                {t("incidentTypes.detail.descriptionLabel")}
              </label>
              <p className="mt-1 text-gray-600">{data.data.description || "-"}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  {t("incidentTypes.detail.createdAtLabel")}
                </label>
                <p className="mt-1 text-gray-600">{fmt.dateTime(data.data.created_at)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  {t("incidentTypes.detail.updatedAtLabel")}
                </label>
                <p className="mt-1 text-gray-600">
                  {data.data.updated_at ? fmt.dateTime(data.data.updated_at) : "-"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">
            {t("incidentTypes.detail.notFound")}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
