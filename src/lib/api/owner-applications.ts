import { mainInstance } from "@/api/mutator/custom-instance";

export type OwnerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";

export interface OwnerApplication {
  id: string;
  user_id: string;
  contact_phone: string;
  city: string | null;
  property_count: number | null;
  message: string | null;
  status: OwnerApplicationStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  applicant?: {
    email: string;
    username: string | null;
    first_name: string | null;
    last_name: string | null;
  } | null;
}

export interface OwnerApplicationEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}
export interface OwnerApplicationList {
  count: number;
  rows: OwnerApplication[];
  page: number;
  pageSize: number;
}

export function getMyOwnerApplication() {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplication | null>>({
    url: "/api/v1/owner-applications/me",
    method: "GET",
  });
}

export function submitOwnerApplication(data: {
  contact_phone: string;
  city?: string | null;
  property_count?: number | null;
  message?: string | null;
}) {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplication>>({
    url: "/api/v1/owner-applications",
    method: "POST",
    data,
  });
}

export function listOwnerApplications(params?: {
  page?: number;
  pageSize?: number;
  status?: OwnerApplicationStatus;
}) {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplicationList>>({
    url: "/api/v1/owner-applications",
    method: "GET",
    params,
  });
}

export function reviewOwnerApplication(
  id: string,
  data: { decision: "APPROVED" | "REJECTED"; review_note?: string | null },
) {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplication>>({
    url: `/api/v1/owner-applications/${id}/review`,
    method: "POST",
    data,
  });
}
