"use client";
import { useTranslations } from "next-intl";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NotificationTemplate } from "@/api/models";

// Raw type/status values are API data; only colors live here — labels resolve
// via t() at render time (templates.card.type.* / templates.card.status.*).
const TYPE_COLORS: Record<string, string> = {
  MARKETING: "bg-pink-50 text-pink-700",
  BILLING: "bg-blue-50 text-blue-700",
  SYSTEM_ALERT: "bg-red-50 text-red-700",
  TRANSACTIONAL: "bg-green-50 text-green-700",
  REMINDER: "bg-yellow-50 text-yellow-700",
  ANNOUNCEMENT: "bg-gray-100 text-gray-700",
};

const KNOWN_TYPES = Object.keys(TYPE_COLORS);

interface Props {
  template: NotificationTemplate;
  onEdit?: (t: NotificationTemplate) => void;
  onDelete?: (t: NotificationTemplate) => void;
  onDuplicate?: (t: NotificationTemplate) => void;
}

export function TemplateCard({ template, onEdit, onDelete, onDuplicate }: Props) {
  const t = useTranslations("notifications");
  const color = TYPE_COLORS[template.type] ?? TYPE_COLORS.ANNOUNCEMENT;
  const typeKey = KNOWN_TYPES.includes(template.type)
    ? `templates.card.type.${template.type}`
    : "templates.card.type.ANNOUNCEMENT";

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900">{template.name}</p>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${color}`}
            >
              {t(typeKey)}
            </span>
          </div>
          <div className="flex shrink-0 gap-1">
            {/* Task 45 §4.1: system templates are Admin-managed; without the
                handlers the card renders read-only for Owner/Staff. */}
            {onDuplicate && (
              <Button
                variant="ghost"
                size="sm"
                title={t("templates.card.duplicate")}
                onClick={() => onDuplicate?.(template)}
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            )}
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                title={t("templates.card.edit")}
                onClick={() => onEdit?.(template)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                title={t("templates.card.delete")}
                onClick={() => onDelete?.(template)}
              >
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
              </Button>
            )}
          </div>
        </div>
        <p className="text-sm font-medium text-gray-700">{template.subject || "—"}</p>
        <p className="mt-1.5 line-clamp-2 text-sm text-gray-500">{template.content}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-400">{template.code}</span>
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
              template.status === "ACTIVE"
                ? "bg-green-50 text-green-700"
                : template.status === "DRAFT"
                  ? "bg-gray-100 text-gray-600"
                  : "bg-red-50 text-red-700"
            }`}
          >
            {template.status === "ACTIVE"
              ? t("templates.card.status.ACTIVE")
              : template.status === "DRAFT"
                ? t("templates.card.status.DRAFT")
                : t("templates.card.status.INACTIVE")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
