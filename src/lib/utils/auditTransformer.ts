import type { EntityChangeItem } from "@/api/models/entityChangeItem";

export interface DisplayAuditLog {
  id: string;
  title: string;
  actor: string;
  timestamp: string;
  description: string;
  changeType: string;
  note?: string;
  changedFields: string[];
}

type AuditLocale = "vi" | "en";

/**
 * Audit labels resolved from the caller's locale (FE-I18N-01 §4.6) — enum
 * values (change_type, entity_type) stay stable API data.
 */
const LABELS: Record<
  AuditLocale,
  {
    changeTypes: Record<string, string>;
    entities: Record<string, string>;
    system: string;
  }
> = {
  vi: {
    changeTypes: { CREATE: "Tạo hồ sơ", UPDATE: "Cập nhật", DELETE: "Xóa" },
    entities: {
      Resident: "cư dân",
      User: "người dùng",
      Property: "khu trọ",
      Contract: "hợp đồng",
      Room: "phòng",
      Bed: "giường",
      Building: "tòa nhà",
      Incident: "sự cố",
    },
    system: "Hệ thống",
  },
  en: {
    changeTypes: { CREATE: "Created record", UPDATE: "Updated", DELETE: "Deleted" },
    entities: {
      Resident: "resident",
      User: "user",
      Property: "property",
      Contract: "contract",
      Room: "room",
      Bed: "bed",
      Building: "building",
      Incident: "incident",
    },
    system: "System",
  },
};

export function transformAuditLog(
  entry: EntityChangeItem,
  options: {
    locale?: AuditLocale;
    /** Locale-aware formatter (pass formatDateTime from @/lib/i18n/format). */
    formatDateTime?: (value: string) => string;
  } = {},
): DisplayAuditLog {
  const { locale = "vi" } = options;
  const labels = LABELS[locale];
  const entity = labels.entities[entry.entity_type] || entry.entity_type.toLowerCase();
  const actionLabel = labels.changeTypes[entry.change_type] || entry.change_type;
  const reason = entry.reason?.trim();

  const timestamp = options.formatDateTime
    ? options.formatDateTime(entry.created_at)
    : entry.created_at;

  return {
    id: entry.id,
    title: actionLabel,
    actor: entry.actor_name || labels.system,
    timestamp,
    description: reason || `${actionLabel} ${entity}`,
    changeType: entry.change_type,
    changedFields: entry.changed_fields,
  };
}
