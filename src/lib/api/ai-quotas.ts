import { mainInstance } from "@/api/mutator/custom-instance";

/** Admin-managed AI assistant quotas (AI-QUOTA, migration 121). */
export type AiQuotaRole = "admin" | "owner" | "staff" | "tenant";
export const AI_QUOTA_ROLES: AiQuotaRole[] = ["admin", "owner", "staff", "tenant"];

export interface AiQuotaSettings {
  roles: Record<AiQuotaRole, number>;
  guest: { daily_tokens: number; daily_tokens_total: number };
}

export interface AiQuotaSettingsState {
  value: AiQuotaSettings;
  updated_at: string | null;
  is_default: boolean;
}

export interface AiQuotaOverride {
  user_id: string;
  email: string;
  full_name: string | null;
  roles: string[];
  daily_limit: number;
  note: string | null;
  used_today: number;
  updated_by_email: string | null;
  updated_at: string;
}

export interface AiUsageReport {
  days: { date: string; requests: number; tokens: number; guest_tokens: number }[];
  by_role: { role: AiQuotaRole | "guest"; requests: number; tokens: number }[];
  top_users: {
    user_id: string;
    email: string;
    full_name: string | null;
    requests: number;
    tokens: number;
  }[];
}

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

export function getAiQuotaSettings() {
  return mainInstance<Envelope<AiQuotaSettingsState>>({
    url: "/api/v1/ai/quota-settings",
    method: "GET",
  });
}

export function updateAiQuotaSettings(
  data: AiQuotaSettings & { expected_updated_at: string | null },
) {
  return mainInstance<Envelope<AiQuotaSettingsState>>({
    url: "/api/v1/ai/quota-settings",
    method: "PUT",
    data,
  });
}

export function getAiQuotaOverrides(params: {
  search?: string;
  page: number;
  pageSize: number;
}) {
  return mainInstance<
    Envelope<{ items: AiQuotaOverride[]; total: number; page: number; pageSize: number }>
  >({
    url: "/api/v1/ai/quota-overrides",
    method: "GET",
    params: {
      ...params,
      ...(params.search?.trim() ? { search: params.search.trim() } : { search: undefined }),
    },
  });
}

export function upsertAiQuotaOverride(
  userId: string,
  data: { daily_limit: number; note: string | null },
) {
  return mainInstance<Envelope<AiQuotaOverride>>({
    url: `/api/v1/ai/quota-overrides/${userId}`,
    method: "PUT",
    data,
  });
}

export function deleteAiQuotaOverride(userId: string) {
  return mainInstance<Envelope<{ user_id: string }>>({
    url: `/api/v1/ai/quota-overrides/${userId}`,
    method: "DELETE",
  });
}

export function getAiUsageReport(days = 7) {
  return mainInstance<Envelope<AiUsageReport>>({
    url: "/api/v1/ai/usage",
    method: "GET",
    params: { days },
  });
}
