"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui";
import { useGetEntityChangeHistory } from "@/api/endpoints/audit-logs";
import { transformAuditLog } from "@/lib/utils/auditTransformer";
import { useFormat } from "@/lib/i18n/use-format";

interface EntityChangeHistoryProps {
  entityType: string;
  entityId: string;
}

const changeTypeBadgeVariant: Record<string, "success" | "secondary" | "danger" | "default"> =
  {
    CREATE: "success",
    UPDATE: "secondary",
    DELETE: "danger",
  };

export function EntityChangeHistory({ entityType, entityId }: EntityChangeHistoryProps) {
  const t = useTranslations("tenants");
  const fmt = useFormat();
  const locale = useLocale() as "vi" | "en";
  const { data, isLoading, error } = useGetEntityChangeHistory({
    entity_type: entityType,
    entity_id: entityId,
    page: 1,
    pageSize: 20,
    sortField: "created_at",
    sortOrder: "desc",
  });

  const displayLogs = useMemo(() => {
    if (!data?.data?.rows) return [];
    // transformAuditLog takes an options arg — map's index must not leak into it.
    return data.data.rows.map((entry) =>
      transformAuditLog(entry, { locale, formatDateTime: fmt.dateTime }),
    );
  }, [data, locale, fmt]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("changeHistory.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative py-12">
            <Spinner />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("changeHistory.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-red-500">{t("changeHistory.loadError")}</p>
            <p className="mt-1 text-xs text-gray-500">
              {(error as Error)?.message ?? t("changeHistory.genericError")}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("changeHistory.title")}</CardTitle>
      </CardHeader>
      <CardContent className="mt-4">
        {displayLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-gray-500">{t("changeHistory.empty")}</p>
          </div>
        ) : (
          <div className="relative flex flex-col gap-0">
            {displayLogs.map((item, idx) => (
              <div key={item.id} className="flex gap-4">
                {/* Timeline dot and line */}
                <div className="flex flex-col items-center">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 ring-4 ring-white">
                    <div className="h-2 w-2 rounded-full bg-blue-600" />
                  </div>
                  {idx < displayLogs.length - 1 && (
                    <div className="mt-1 w-px flex-1 bg-gray-200" style={{ minHeight: 24 }} />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={changeTypeBadgeVariant[item.changeType] ?? "default"}>
                      {item.title}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {item.actor} · {item.timestamp}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-700">{item.description}</p>

                  {/* Show changed field list for UPDATE */}
                  {item.changeType === "UPDATE" && item.changedFields.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {item.changedFields.map((f) => (
                        <span
                          key={f}
                          className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-600"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Backend-generated reason (e.g. "Created new resident: Nguyễn Văn A") */}
                  {item.note && (
                    <p className="mt-1 text-xs text-gray-500 italic">{item.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
