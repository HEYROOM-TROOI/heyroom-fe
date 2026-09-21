/**
 * Audit Log Transformer
 * Transform raw audit log data from backend to human-readable Vietnamese descriptions
 *
 * Real API response structure (from audit-log-integration.md + actual response):
 * - before/after/changed_fields are NESTED inside payload object
 * - changed_fields is an OBJECT {0: "field1", 1: "field2"} NOT an array
 * - reason is backend-generated (e.g. "Created new resident: Nguyễn Văn A")
 */

export interface AuditLogPayload {
  meta: {
    source: string;
    version: number;
    timestamp: string;
  };
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  // Backend returns object {0: "field", 1: "field"} or array — handle both
  changed_fields: Record<string, string> | string[];
  context: Record<string, unknown>;
}

export interface AuditLogEntry {
  id: string;
  entity_type: string;
  entity_id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  change_type: "CREATE" | "UPDATE" | "DELETE";
  reason: string | null;
  created_at: string;
  payload: AuditLogPayload;
  payload_size?: number;
  event_version?: number;
}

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

// Normalize changed_fields: handles both object {0: "field"} and string[]
function normalizeChangedFields(raw: Record<string, string> | string[] | undefined): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  // Object form: {0: "full_name", 1: "email", ...}
  return Object.values(raw);
}

// Field label mapping (Vietnamese) — entity-specific
const getFieldLabel = (field: string, entityType: string): string => {
  const commonLabels: Record<string, string> = {
    full_name: "Họ tên",
    name: "Tên",
    email: "Email",
    phone: "Số điện thoại",
    id_card: "CMND/CCCD",
    date_of_birth: "Ngày sinh",
    nationality: "Quốc tịch",
    status: "Trạng thái",
    user_id: "Người dùng",
    created_at: "Ngày tạo",
    updated_at: "Ngày cập nhật",
  };

  const residentLabels: Record<string, string> = {
    job: "Nghề nghiệp",
    bed_ids: "Giường",
    move_in_at: "Ngày chuyển vào",
    emergency_contact_name: "Người liên hệ khẩn cấp",
    emergency_contact_phone: "SĐT người liên hệ",
    emergency_contact_relationship: "Quan hệ người liên hệ",
  };

  const userLabels: Record<string, string> = {
    username: "Tên đăng nhập",
    role: "Vai trò",
    first_name: "Tên",
    last_name: "Họ",
  };

  const labels: Record<string, string> = {
    ...commonLabels,
    ...(entityType === "Resident" ? residentLabels : {}),
    ...(entityType === "User" ? userLabels : {}),
  };

  return labels[field] || field;
};

const changeTypeLabels: Record<string, string> = {
  CREATE: "Tạo hồ sơ",
  UPDATE: "Cập nhật",
  DELETE: "Xóa",
};

const entityTranslations: Record<string, string> = {
  Resident: "cư dân",
  User: "người dùng",
  Facility: "cơ sở vật chất",
  Room: "phòng",
  Bed: "giường",
  Building: "tòa nhà",
  Incident: "sự cố",
};

const generateDescription = (entry: AuditLogEntry, changedFields: string[]): string => {
  const { change_type, entity_type, payload } = entry;
  const after = payload.after;
  const translatedEntity = entityTranslations[entity_type] || entity_type.toLowerCase();

  switch (change_type) {
    case "CREATE": {
      const entityName =
        (after?.full_name as string) ||
        (after?.name as string) ||
        (after?.email as string) ||
        "";
      return entityName
        ? `Tạo ${translatedEntity}: ${entityName}`
        : `Tạo ${translatedEntity} mới`;
    }

    case "UPDATE": {
      if (changedFields.length === 0) return `Cập nhật ${translatedEntity}`;
      if (changedFields.length === 1)
        return `Cập nhật ${getFieldLabel(changedFields[0], entity_type)}`;
      if (changedFields.length <= 3) {
        const labels = changedFields.map((f) => getFieldLabel(f, entity_type));
        return `Cập nhật các trường: ${labels.join(", ")}`;
      }
      const labels = changedFields.slice(0, 3).map((f) => getFieldLabel(f, entity_type));
      return `Cập nhật ${changedFields.length} trường: ${labels.join(", ")}...`;
    }

    case "DELETE": {
      const before = payload.before;
      const deletedName =
        (before?.full_name as string) ||
        (before?.name as string) ||
        (before?.email as string) ||
        "";
      return deletedName
        ? `Xóa ${translatedEntity}: ${deletedName}`
        : `Xóa ${translatedEntity}`;
    }

    default:
      return `${change_type} ${translatedEntity}`;
  }
};

export function transformAuditLog(entry: AuditLogEntry): DisplayAuditLog {
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const changedFields = normalizeChangedFields(entry.payload?.changed_fields);

  return {
    id: entry.id,
    title: changeTypeLabels[entry.change_type] || entry.change_type,
    actor: entry.actor_name || "Hệ thống",
    timestamp: formatDate(entry.created_at),
    description: generateDescription(entry, changedFields),
    changeType: entry.change_type,
    // Use backend reason if available (it's already human-readable)
    note: entry.reason || undefined,
    changedFields,
  };
}
