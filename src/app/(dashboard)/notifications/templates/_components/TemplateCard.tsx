import { Copy, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NotificationTemplate } from "@/api/models";

const TYPE_META: Record<string, { label: string; color: string }> = {
  MARKETING: { label: "Marketing", color: "bg-pink-50 text-pink-700" },
  BILLING: { label: "Hóa đơn", color: "bg-blue-50 text-blue-700" },
  SYSTEM_ALERT: { label: "Cảnh báo", color: "bg-red-50 text-red-700" },
  TRANSACTIONAL: { label: "Giao dịch", color: "bg-green-50 text-green-700" },
  REMINDER: { label: "Nhắc nhở", color: "bg-yellow-50 text-yellow-700" },
  ANNOUNCEMENT: { label: "Thông báo", color: "bg-gray-100 text-gray-700" },
};

interface Props {
  template: NotificationTemplate;
  onEdit?: (t: NotificationTemplate) => void;
  onDelete?: (t: NotificationTemplate) => void;
  onDuplicate?: (t: NotificationTemplate) => void;
}

export function TemplateCard({ template, onEdit, onDelete, onDuplicate }: Props) {
  const meta = TYPE_META[template.type] || TYPE_META.ANNOUNCEMENT;

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900">{template.name}</p>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${meta.color}`}
            >
              {meta.label}
            </span>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="sm"
              title="Nhân bản"
              onClick={() => onDuplicate?.(template)}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              title="Chỉnh sửa"
              onClick={() => onEdit?.(template)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="sm" title="Xóa" onClick={() => onDelete?.(template)}>
              <Trash2 className="h-3.5 w-3.5 text-red-400" />
            </Button>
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
              ? "Hoạt động"
              : template.status === "DRAFT"
                ? "Bản nháp"
                : "Tạm dừng"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
