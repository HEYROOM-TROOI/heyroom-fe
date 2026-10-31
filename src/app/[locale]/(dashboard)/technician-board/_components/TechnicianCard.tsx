"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Edit, Trash2, Wrench, MapPin } from "lucide-react";
import type { Technician } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface TechnicianCardProps {
  technician: Technician;
  priorityConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
  statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
  onEdit?: (id: string) => void;
  onDelete?: (id: string, name: string) => void;
}

export function TechnicianCard({
  technician,
  priorityConfig,
  statusConfig,
  onEdit,
  onDelete,
}: TechnicianCardProps) {
  const t = useTranslations("operations");

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="mb-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={technician.name || ""} size="md" />
          <div>
            <CardTitle className="text-base">{technician.name}</CardTitle>
            <p className="mt-0.5 text-sm text-gray-500">{technician.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onEdit(technician.id)}
              title={t("technicianBoard.card.edit")}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onDelete(technician.id, technician.name || "")}
              title={t("technicianBoard.card.delete")}
            >
              <Trash2 className="h-4 w-4" style={{ color: "var(--danger)" }} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Specialties */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {technician.specialties.map((specialty) => (
            <Badge key={specialty} variant="secondary" className="text-xs">
              {specialty}
            </Badge>
          ))}
        </div>

        {/* Issue count badge */}
        <div className="mb-3 flex items-center gap-2">
          <div className="bg-brand-50 flex h-8 w-8 items-center justify-center rounded-lg">
            <Wrench className="text-brand-500 h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-gray-800">
            {t("technicianBoard.card.activeIssues", { count: technician.issues.length })}
          </span>
        </div>

        {/* Issues list */}
        {technician.issues.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-6 text-center">
            <p className="text-sm text-gray-500">{t("technicianBoard.card.noIssues")}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {technician.issues.map((issue) => (
              <div key={issue.id} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-medium text-gray-800">
                      {issue.title}
                    </h4>
                    <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" />
                      {issue.room}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <Badge
                      variant={priorityConfig[issue.priority]?.variant || "default"}
                      className="text-xs"
                    >
                      {priorityConfig[issue.priority]
                        ? t(priorityConfig[issue.priority].labelKey)
                        : issue.priority}
                    </Badge>
                    <Badge
                      variant={statusConfig[issue.status]?.variant || "default"}
                      className="text-xs"
                    >
                      {statusConfig[issue.status]
                        ? t(statusConfig[issue.status].labelKey)
                        : issue.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
