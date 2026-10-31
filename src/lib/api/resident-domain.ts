import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosRequestConfig } from "axios";
import { mainInstance } from "@/api/mutator/custom-instance";

export type ResidentStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING_INVITE"
  | "MOVED_OUT"
  | "ARCHIVED";
export type ResidentAccessStatus = "PENDING" | "ACTIVE" | "ENDED";
export type ResidentStayType = "PERMANENT" | "TEMPORARY" | "GUEST" | "MAINTENANCE";
export type ResidenceRecordStatus = "NOT_AVAILABLE" | "IN_PROGRESS" | "AVAILABLE";

export interface ResidentAccess {
  id: string;
  property_id: string;
  status: ResidentAccessStatus;
  started_at: string | null;
  ended_at: string | null;
}

export interface ResidentStay {
  id: string;
  resident_id: string;
  room_id: string;
  bed_id: string | null;
  move_in_at: string;
  move_out_at: string | null;
  stay_type: ResidentStayType;
  derived_status: "PLANNED" | "ACTIVE" | "CHECKED_OUT";
  move_out_reason: string | null;
  move_out_notes: string | null;
}

export interface ResidentDocument {
  id: string;
  resident_id: string;
  property_id: string | null;
  file_id: string;
  document_type: "CCCD" | "PASSPORT" | "CONTRACT_SCAN" | "OTHER";
  document_name: string | null;
  issued_date: string | null;
  expiry_date: string | null;
  is_primary: boolean;
  verified_at: string | null;
}

export interface ResidenceRecord {
  id: string;
  resident_id: string;
  status: ResidenceRecordStatus;
  processing_note: string | null;
  residence_start_date: string | null;
  residence_end_date: string | null;
  processing_started_at?: string | null;
  submitted_at?: string | null;
  file_ids: string[];
}

export interface Resident {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  id_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  emergency_contact_relation: string | null;
  status: ResidentStatus;
  version: number;
  property_access?: ResidentAccess[];
  stays?: ResidentStay[];
  documents?: ResidentDocument[];
  residence_records?: ResidenceRecord[];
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

export interface ResidentListParams {
  page?: number;
  pageSize?: number;
  property_id?: string;
  room_id?: string;
  status?: ResidentStatus;
  search?: string;
}

export interface ResidenceRecordListParams {
  page?: number;
  pageSize?: number;
  resident_id?: string;
  status?: ResidenceRecordStatus;
}

export interface ResidentCreateInput {
  property_id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  id_number?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  emergency_contact_relation?: string | null;
}

export interface ResidentUpdateInput extends Partial<
  Omit<ResidentCreateInput, "property_id">
> {
  version: number;
}

export interface ResidentStayCreateInput {
  property_id: string;
  room_id: string;
  bed_id?: string | null;
  move_in_at?: string;
  stay_type?: ResidentStayType;
}

export interface ResidentDocumentCreateInput {
  property_id: string;
  file_id: string;
  document_type: ResidentDocument["document_type"];
  document_name?: string | null;
  issued_date?: string | null;
  expiry_date?: string | null;
  is_primary?: boolean;
}

export interface ResidenceRecordCreateInput {
  resident_id: string;
  status?: ResidenceRecordStatus;
  processing_note?: string | null;
  residence_start_date?: string | null;
  residence_end_date?: string | null;
  file_ids?: string[];
}

export type ResidenceRecordUpdateInput = Partial<
  Omit<ResidenceRecordCreateInput, "resident_id">
>;

function request<T>(config: AxiosRequestConfig): Promise<T> {
  return mainInstance<T>(config);
}

export function listResidents(params?: ResidentListParams) {
  return request<ApiEnvelope<PageData<Resident>>>({
    url: "/api/v1/residents",
    method: "GET",
    params,
  });
}

export function getResident(id: string) {
  return request<ApiEnvelope<Resident>>({ url: `/api/v1/residents/${id}`, method: "GET" });
}

export function createResident(data: ResidentCreateInput) {
  return request<ApiEnvelope<Resident>>({ url: "/api/v1/residents", method: "POST", data });
}

export function updateResident(id: string, data: ResidentUpdateInput) {
  return request<ApiEnvelope<Resident>>({
    url: `/api/v1/residents/${id}`,
    method: "PATCH",
    data,
  });
}

export function deleteResident(id: string) {
  return request<ApiEnvelope<Resident>>({ url: `/api/v1/residents/${id}`, method: "DELETE" });
}

export function listResidentStays(residentId: string) {
  return request<ApiEnvelope<ResidentStay[]>>({
    url: `/api/v1/residents/${residentId}/stays`,
    method: "GET",
  });
}

export function createResidentStay(residentId: string, data: ResidentStayCreateInput) {
  return request<ApiEnvelope<ResidentStay>>({
    url: `/api/v1/residents/${residentId}/stays`,
    method: "POST",
    data,
  });
}

export function listResidentDocuments(residentId: string) {
  return request<ApiEnvelope<ResidentDocument[]>>({
    url: `/api/v1/residents/${residentId}/documents`,
    method: "GET",
  });
}

export function createResidentDocument(residentId: string, data: ResidentDocumentCreateInput) {
  return request<ApiEnvelope<ResidentDocument>>({
    url: `/api/v1/residents/${residentId}/documents`,
    method: "POST",
    data,
  });
}

export interface TenantInvitation {
  id: string;
  resident_id: string;
  property_id: string;
  room_id: string;
  recipient_email: string;
  expires_at: string;
  accepted_at: string | null;
  delivery_status: "PENDING" | "SENT" | "LOCAL" | "FAILED";
  dev_url?: string;
}

export function listTenantInvitations(residentId: string, propertyId: string) {
  return request<ApiEnvelope<TenantInvitation[]>>({
    url: `/api/v1/residents/${residentId}/invitations`,
    method: "GET",
    params: { property_id: propertyId },
  });
}

export function issueTenantInvitation(
  residentId: string,
  propertyId: string,
  roomId: string,
  replace = false,
) {
  return request<ApiEnvelope<TenantInvitation>>({
    url: `/api/v1/residents/${residentId}/invitations`,
    method: "POST",
    data: { property_id: propertyId, room_id: roomId, replace },
  });
}

export interface TenantInvitationAcceptInput {
  token: string;
  consent: true;
  full_name: string;
  phone?: string | null;
  id_number?: string | null;
  date_of_birth?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
}

export function acceptTenantInvitation(data: TenantInvitationAcceptInput) {
  return request<
    ApiEnvelope<{
      resident_id: string;
      property_id: string;
      room_id: string;
      status: "PENDING_CONTRACT";
    }>
  >({
    url: "/api/v1/resident-invitations/accept",
    method: "POST",
    data,
  });
}

export function residentDocumentFileUrl(fileId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";
  return `${baseUrl}/api/v1/files/${encodeURIComponent(fileId)}/content?mode=download`;
}

export function listResidenceRecords(params?: ResidenceRecordListParams) {
  return request<ApiEnvelope<PageData<ResidenceRecord>>>({
    url: "/api/v1/residence-records",
    method: "GET",
    params,
  });
}

export function getResidenceRecord(id: string) {
  return request<ApiEnvelope<ResidenceRecord>>({
    url: `/api/v1/residence-records/${id}`,
    method: "GET",
  });
}

export function createResidenceRecord(data: ResidenceRecordCreateInput) {
  return request<ApiEnvelope<ResidenceRecord>>({
    url: "/api/v1/residence-records",
    method: "POST",
    data,
  });
}

export function updateResidenceRecord(id: string, data: ResidenceRecordUpdateInput) {
  return request<ApiEnvelope<ResidenceRecord>>({
    url: `/api/v1/residence-records/${id}`,
    method: "PATCH",
    data,
  });
}

export const residentQueryKeys = {
  all: ["resident-domain"] as const,
  list: (params?: ResidentListParams) => ["resident-domain", "list", params] as const,
  detail: (id: string) => ["resident-domain", "detail", id] as const,
  stays: (id: string) => ["resident-domain", "stays", id] as const,
  documents: (id: string) => ["resident-domain", "documents", id] as const,
  records: (params?: ResidenceRecordListParams) =>
    ["resident-domain", "records", params] as const,
};

export function useResidents(params?: ResidentListParams, enabled = true) {
  return useQuery({
    queryKey: residentQueryKeys.list(params),
    queryFn: () => listResidents(params),
    enabled,
  });
}

export function useResident(id: string) {
  return useQuery({
    queryKey: residentQueryKeys.detail(id),
    queryFn: () => getResident(id),
    enabled: Boolean(id),
  });
}

export function useResidentStays(id: string) {
  return useQuery({
    queryKey: residentQueryKeys.stays(id),
    queryFn: () => listResidentStays(id),
    enabled: Boolean(id),
  });
}

export function useResidentDocuments(id: string) {
  return useQuery({
    queryKey: residentQueryKeys.documents(id),
    queryFn: () => listResidentDocuments(id),
    enabled: Boolean(id),
  });
}

export function useResidenceRecords(params?: ResidenceRecordListParams) {
  return useQuery({
    queryKey: residentQueryKeys.records(params),
    queryFn: () => listResidenceRecords(params),
  });
}

export function useCreateResidenceRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createResidenceRecord,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: residentQueryKeys.all }),
  });
}

export function useUpdateResidenceRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ResidenceRecordUpdateInput }) =>
      updateResidenceRecord(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: residentQueryKeys.all }),
  });
}

export function useCreateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createResident,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: residentQueryKeys.all }),
  });
}

export function useUpdateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ResidentUpdateInput }) =>
      updateResident(id, data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: residentQueryKeys.detail(variables.id) });
      void queryClient.invalidateQueries({ queryKey: residentQueryKeys.all });
    },
  });
}

export function useDeleteResidentDomain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteResident,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: residentQueryKeys.all }),
  });
}

export function useCreateResidentStay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      residentId,
      data,
    }: {
      residentId: string;
      data: ResidentStayCreateInput;
    }) => createResidentStay(residentId, data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: residentQueryKeys.detail(variables.residentId),
      });
      void queryClient.invalidateQueries({
        queryKey: residentQueryKeys.stays(variables.residentId),
      });
    },
  });
}
