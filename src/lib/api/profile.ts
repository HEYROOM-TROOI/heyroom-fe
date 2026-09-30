import { mainInstance } from "@/api/mutator/custom-instance";

export interface AccountProfile {
  id: string;
  email: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone?: string | null;
  profile_address?: string | null;
  avatar_id?: string | null;
  avatar_url?: string | null;
  roles?: string[];
  primary_role?: string | null;
  permissions?: string[];
  dashboard_capabilities?: string[];
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}

export function getAccountProfile() {
  return mainInstance<ApiEnvelope<AccountProfile>>({
    url: "/api/v1/auth/profile",
    method: "GET",
  });
}

export function updateAccountProfile(data: {
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  profile_address?: string | null;
  avatar_id?: string | null;
}) {
  return mainInstance<ApiEnvelope<{ updated: boolean }>>({
    url: "/api/v1/auth/profile",
    method: "PUT",
    data,
  });
}

export function requestEmailChange(data: { new_email: string; confirm_password: string }) {
  return mainInstance<ApiEnvelope<{ expires_in_seconds: number; dev_code?: string }>>({
    url: "/api/v1/auth/profile/email-change/request",
    method: "POST",
    data,
  });
}

export function confirmEmailChange(data: { code: string }) {
  return mainInstance<ApiEnvelope<{ success: boolean; sessions_revoked: boolean }>>({
    url: "/api/v1/auth/profile/email-change/confirm",
    method: "POST",
    data,
  });
}
