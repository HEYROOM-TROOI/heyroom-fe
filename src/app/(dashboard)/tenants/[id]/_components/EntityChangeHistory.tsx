"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui";
import { useGetEntityChangeHistory } from "@/api/endpoints/audit-logs";
import { transformAuditLog, type AuditLogEntry } from "@/lib/utils/auditTransformer";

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
    return data.data.rows.map((row) => transformAuditLog(row as unknown as AuditLogEntry));
  }, [data]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử thay đổi hồ sơ</CardTitle>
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
          <CardTitle>Lịch sử thay đổi hồ sơ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-red-500">Không thể tải lịch sử thay đổi</p>
            <p className="mt-1 text-xs text-gray-500">
              {(error as Error)?.message ?? "Có lỗi xảy ra"}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử thay đổi hồ sơ</CardTitle>
      </CardHeader>
      <CardContent className="mt-4">
        {displayLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-gray-500">Chưa có lịch sử thay đổi</p>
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
