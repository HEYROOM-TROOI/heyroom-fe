import { useQuery } from "@tanstack/react-query";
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

export interface SignInMethods {
  has_password: boolean;
  google_email: string | null;
}

/** Whether this account has a password and which Google account opens it. */
export function useSignInMethods(enabled: boolean) {
  return useQuery({
    queryKey: ["account", "sign-in-methods"],
    queryFn: async () => {
      const response = await mainInstance<ApiEnvelope<SignInMethods>>({
        url: "/api/v1/auth/sign-in-methods",
        method: "GET",
      });
      return response.data ?? null;
    },
    enabled,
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

export type LegalGender = "MALE" | "FEMALE" | "OTHER";

/** Identity printed on and signed into contracts (self-declared, shared by owner and tenant). */
export interface LegalProfile {
  saved: boolean;
  complete: boolean;
  missing_fields: string[];
  full_name: string | null;
  date_of_birth: string | null;
  gender: LegalGender | null;
  id_number: string | null;
  id_issued_date: string | null;
  id_issued_place: string | null;
  permanent_address: string | null;
  phone: string | null;
  signature_image: string | null;
  signature_updated_at: string | null;
  id_front_file_id: string | null;
  id_back_file_id: string | null;
  id_source: "QR_SCAN" | "MANUAL" | null;
  updated_at: string | null;
}

export interface LegalProfileInput {
  full_name: string;
  date_of_birth: string;
  gender: LegalGender;
  id_number: string;
  id_issued_date: string;
  id_issued_place: string;
  permanent_address: string;
  phone: string;
  signature_image?: string | null;
  id_front_file_id?: string | null;
  id_back_file_id?: string | null;
  id_source?: "QR_SCAN" | "MANUAL";
}

export const LEGAL_PROFILE_QUERY_KEY = ["/api/v1/auth/profile/legal"];

export function useLegalProfile(enabled = true) {
  return useQuery({
    queryKey: LEGAL_PROFILE_QUERY_KEY,
    queryFn: () =>
      mainInstance<ApiEnvelope<LegalProfile>>({
        url: "/api/v1/auth/profile/legal",
        method: "GET",
      }),
    enabled,
  });
}

export function updateLegalProfile(data: LegalProfileInput) {
  return mainInstance<ApiEnvelope<LegalProfile>>({
    url: "/api/v1/auth/profile/legal",
    method: "PUT",
    data,
  });
}

/** What the server really returns; the generated session model still has older field names. */
export interface AccountSession {
  id: string;
  platform: string | null;
  device_name: string | null;
  ip_address: string | null;
  user_agent: string | null;
  is_current: boolean;
  last_used_at: string | null;
  refresh_expires_at: string | null;
}

export const ACCOUNT_SESSIONS_QUERY_KEY = ["/api/v1/auth/sessions"];

export function useAccountSessions(enabled: boolean) {
  return useQuery({
    queryKey: ACCOUNT_SESSIONS_QUERY_KEY,
    queryFn: () =>
      mainInstance<ApiEnvelope<{ rows: AccountSession[] }>>({
        url: "/api/v1/auth/sessions",
        method: "GET",
        params: { page: 1, pageSize: 50 },
      }),
    enabled,
  });
}
