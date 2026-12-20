import { useQuery } from "@tanstack/react-query";
import type { AxiosRequestConfig } from "axios";
import { mainInstance } from "@/api/mutator/custom-instance";

export type ContractStatus =
  | "DRAFT"
  | "PENDING_SIGNATURE"
  | "SIGNED"
  | "ACTIVE"
  | "ENDING_SOON"
  | "ENDED"
  | "TERMINATED"
  | "ARCHIVED"
  | "CANCELLED";

export type ContractSignatureMethod =
  | "IN_APP_SIGNATURE"
  | "IN_APP_ACCEPTANCE"
  | "PAPER_SCAN"
  | "EXTERNAL_ESIGN";

export function contractFileUrl(id: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  return `${baseUrl ?? ""}/api/v1/files/${encodeURIComponent(id)}/content?mode=download`;
}

export interface ContractRecord {
  id: string;
  contract_number: string;
  contract_type_id: string | null;
  property_id: string;
  room_id: string;
  bed_id: string | null;
  resident_id: string;
  start_date: string;
  end_date: string | null;
  signed_at: string | null;
  monthly_rent: number | string;
  deposit_amount: number | string;
  payment_day: number;
  status: ContractStatus;
  termination_reason: string | null;
  terminated_at: string | null;
  version: number;
  terms_snapshot: Record<string, unknown> | null;
  signed_file_id: string | null;
  draft_file_id?: string | null;
  room_summary?: {
    id: string;
    name: string;
    floor: number | null;
    area_m2: number | string | null;
    capacity: number;
    monthly_rent: number | string;
    status: string;
  } | null;
  property_summary?: {
    id: string;
    name: string;
    property_type: string;
    address_line: string;
    city: string;
    district: string | null;
    ward: string | null;
  } | null;
  signature_method: ContractSignatureMethod | null;
  signing_provider: string | null;
  signing_reference: string | null;
  renewal_of_contract_id: string | null;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContractEvent {
  id: string;
  contract_id: string;
  actor_id: string | null;
  event_type: string;
  from_status: ContractStatus | null;
  to_status: ContractStatus | null;
  contract_version: number;
  event_data: Record<string, unknown>;
  request_id: string | null;
  trace_id: string | null;
  created_at: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  trace_id?: string | null;
  timestamp?: string;
  errors?: unknown[] | null;
}

export interface PageData<T> {
  count: number;
  rows: T[];
  page: number;
  pageSize: number;
}

export interface ContractQuery {
  page?: number;
  pageSize?: number;
  property_id?: string;
  resident_id?: string;
  status?: ContractStatus;
  expiring_within_days?: number;
}

export interface ContractDraftInput {
  property_id: string;
  room_id: string;
  resident_id: string;
  bed_id?: string | null;
  contract_type_id?: string | null;
  start_date: string;
  end_date?: string | null;
  monthly_rent: number;
  deposit_amount: number;
  payment_day: number;
  occupant_count?: number;
  vehicle_count?: number;
}

function request<T>(config: AxiosRequestConfig): Promise<T> {
  return mainInstance<T>(config);
}

export function listContracts(params: ContractQuery = {}) {
  return request<ApiEnvelope<PageData<ContractRecord>>>({
    url: "/api/v1/contracts",
    method: "GET",
    params,
  });
}

export function getContract(id: string) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}`,
    method: "GET",
  });
}

export function getContractTimeline(id: string) {
  return request<ApiEnvelope<ContractEvent[]>>({
    url: `/api/v1/contracts/${id}/timeline`,
    method: "GET",
  });
}

export function createContractDraft(data: ContractDraftInput) {
  return request<ApiEnvelope<ContractRecord>>({
    url: "/api/v1/contracts",
    method: "POST",
    data,
  });
}

export function updateContractDraft(
  id: string,
  data: Partial<ContractDraftInput> & { version: number },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}`,
    method: "PATCH",
    data,
  });
}

export function submitContract(
  id: string,
  data:
    | { version: number; draft_file_id: string; signature_method: "PAPER_SCAN" }
    | {
        version: number;
        signature_method: "IN_APP_SIGNATURE";
        signature_image?: string;
        consent: true;
      },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/submit`,
    method: "POST",
    data,
  });
}

/** Tenant signs the frozen in-app document whose hash they just read. */
export function signContract(
  id: string,
  data: { version: number; document_sha256: string; signature_image?: string; consent: true },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/sign`,
    method: "POST",
    data,
  });
}

export function useContract(id: string) {
  return useQuery({
    queryKey: ["/api/v1/contracts", id],
    queryFn: () => getContract(id),
    enabled: Boolean(id),
  });
}

export function recordContractExecution(
  id: string,
  data: {
    version: number;
    signed_file_id: string;
    signed_at?: string;
    signing_reference?: string;
  },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/execution`,
    method: "POST",
    data,
  });
}

export function cancelContract(
  id: string,
  data: { version: number; reason: string; external_handoff_cancelled?: boolean },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/cancel`,
    method: "POST",
    data,
  });
}

export function reviewContract(
  id: string,
  data: { version: number; decision: "ACKNOWLEDGE" | "DECLINE"; comment?: string },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/review`,
    method: "POST",
    data,
  });
}

export function activateContract(id: string, version: number) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/activate`,
    method: "POST",
    data: { version },
  });
}

export function terminateContract(id: string, data: { version: number; reason: string }) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/terminate`,
    method: "POST",
    data,
  });
}

export function renewContract(
  id: string,
  data: {
    version: number;
    start_date: string;
    end_date?: string | null;
    monthly_rent?: number;
    deposit_amount?: number;
    payment_day?: number;
  },
) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/renew`,
    method: "POST",
    data,
  });
}

export function endExpiredContract(id: string, version: number) {
  return request<ApiEnvelope<ContractRecord>>({
    url: `/api/v1/contracts/${id}/end`,
    method: "POST",
    data: { version },
  });
}

export function useContracts(params: ContractQuery = {}, enabled = true) {
  return useQuery({
    queryKey: ["/api/v1/contracts", params],
    queryFn: () => listContracts(params),
    enabled,
  });
}

export function useContractTimeline(id: string) {
  return useQuery({
    queryKey: ["/api/v1/contracts", id, "timeline"],
    queryFn: () => getContractTimeline(id),
    enabled: Boolean(id),
  });
}

export interface ContractDocument {
  contract_id: string;
  contract_number: string;
  template_id: string;
  code: string;
  title: string;
  kind: "CONTRACT" | "ANNEX";
  place_and_date: string;
  signatures: {
    left: string;
    right: string;
    left_name: string | null;
    right_name: string | null;
    left_image: string | null;
    right_image: string | null;
    left_signed_at: string | null;
    right_signed_at: string | null;
  };
  content: string;
  signature_method: ContractSignatureMethod | null;
  /** In-app documents: hash of `content`, echoed back when the Tenant signs. */
  document_sha256: string | null;
  /** In-app documents awaiting the Tenant: legal-profile fields still to declare. */
  lessee_missing_fields: string[];
}

/** Printable contract (or annex from the same template library) filled from the contract. */
export function useContractDocument(id: string, templateId?: string | null) {
  return useQuery({
    queryKey: ["/api/v1/contracts", id, "document", templateId ?? null],
    queryFn: () =>
      request<ApiEnvelope<ContractDocument>>({
        url: `/api/v1/contracts/${encodeURIComponent(id)}/document`,
        method: "GET",
        params: templateId ? { template_id: templateId } : undefined,
      }),
    enabled: Boolean(id),
  });
}
