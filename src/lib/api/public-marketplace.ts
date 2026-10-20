import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import baseConfig from "@configs/base";
import type { ContractStatus } from "@/lib/api/contracts";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}
export interface PublicPropertyRoom {
  id: string;
  name: string;
  capacity: number;
  monthly_rent: number;
  area_m2: number | null;
}
export interface PublicListingMedia {
  id: string;
  mime_type: string;
  url: string;
  is_cover: boolean;
}
export interface PublicProperty {
  listing_id: string;
  slug: string;
  title: string;
  description: string | null;
  available_from: string | null;
  owner_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  contact_zalo: string | null;
  id: string;
  name: string;
  property_type: "HOUSE" | "MINI_APARTMENT" | "DORM" | "OTHER";
  address_line: string;
  city: string;
  district: string | null;
  ward: string | null;
  latitude: number | null;
  longitude: number | null;
  monthly_rent: number | null;
  rooms: PublicPropertyRoom[];
  media: PublicListingMedia[];
}
export interface PublicPropertyPage {
  count: number;
  rows: PublicProperty[];
  page: number;
  pageSize: number;
}
export type InquiryType = "VIEWING" | "RENTAL";
export type InquiryStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED";
export interface PropertyInquiry {
  id: string;
  property_id: string;
  room_id: string | null;
  user_id: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  request_type: InquiryType;
  preferred_at: string | null;
  move_in_date: string | null;
  occupant_count: number | null;
  handoff_consented_at: string | null;
  resident_id: string | null;
  message: string | null;
  status: InquiryStatus;
  owner_note: string | null;
  responded_by: string | null;
  responded_at: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  property_name?: string;
  room_name?: string | null;
  contract_id?: string | null;
  contract_status?: Exclude<ContractStatus, "DRAFT"> | null;
}
export interface PropertyInquiryPage {
  count: number;
  rows: PropertyInquiry[];
  page: number;
  pageSize: number;
}

const keys = {
  publicProperties: (filters: PublicListingFilters) => ["public-properties", filters] as const,
  publicProperty: (id: string) => ["public-property", id] as const,
  ownerInquiries: (status?: InquiryStatus) => ["property-inquiries", status ?? ""] as const,
  myInquiries: (page: number, pageSize: number) =>
    ["my-property-inquiries", page, pageSize] as const,
};

export interface PublicListingFilters {
  q?: string;
  city?: string;
  district?: string;
  ward?: string;
  property_type?: PublicProperty["property_type"];
  min_rent?: number;
  max_rent?: number;
  page?: number;
  pageSize?: number;
}

export function publicListingMediaUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
}

export async function listPublicListings(filters: PublicListingFilters = {}) {
  return mainInstance<ApiEnvelope<PublicPropertyPage>>({
    url: "/api/v1/public/listings",
    method: "GET",
    params: {
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 12,
      ...(filters.q?.trim() ? { q: filters.q.trim() } : {}),
      ...(filters.city?.trim() ? { city: filters.city.trim() } : {}),
      ...(filters.district?.trim() ? { district: filters.district.trim() } : {}),
      ...(filters.ward?.trim() ? { ward: filters.ward.trim() } : {}),
      ...(filters.property_type ? { property_type: filters.property_type } : {}),
      ...(filters.min_rent !== undefined ? { min_rent: filters.min_rent } : {}),
      ...(filters.max_rent !== undefined ? { max_rent: filters.max_rent } : {}),
    },
  });
}

export async function getPublicListing(slug: string) {
  return mainInstance<ApiEnvelope<PublicProperty>>({
    url: `/api/v1/public/listings/${encodeURIComponent(slug)}`,
    method: "GET",
  });
}

export async function createPublicPropertyInquiry(data: {
  property_id: string;
  room_id: string;
  request_type: InquiryType;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  preferred_at?: string;
  move_in_date?: string;
  occupant_count?: number;
  handoff_consent?: boolean;
  message?: string | null;
}) {
  return mainInstance<
    ApiEnvelope<{
      id: string;
      property_id: string;
      room_id: string;
      status: InquiryStatus;
      created_at: string;
    }>
  >({
    url: "/api/v1/public/property-inquiries",
    method: "POST",
    data,
  });
}

export function usePublicListings(
  filters: PublicListingFilters = {},
  initialPage?: PublicPropertyPage,
) {
  return useQuery({
    queryKey: keys.publicProperties(filters),
    queryFn: () => listPublicListings(filters),
    ...(initialPage
      ? {
          initialData: { success: true, data: initialPage } as ApiEnvelope<PublicPropertyPage>,
          initialDataUpdatedAt: 0,
          refetchOnMount: "always" as const,
        }
      : {}),
  });
}

export function useMyPropertyInquiries(page = 1, pageSize = 20, enabled = true) {
  return useQuery({
    queryKey: keys.myInquiries(page, pageSize),
    queryFn: () =>
      mainInstance<ApiEnvelope<PropertyInquiryPage>>({
        url: "/api/v1/property-inquiries/mine",
        method: "GET",
        params: { page, pageSize },
      }),
    enabled,
    refetchInterval: enabled ? 30_000 : false,
    refetchOnWindowFocus: true,
  });
}

export function usePublicListing(slug: string, initialListing?: PublicProperty) {
  return useQuery({
    queryKey: keys.publicProperty(slug),
    queryFn: () => getPublicListing(slug),
    enabled: Boolean(slug),
    ...(initialListing
      ? {
          initialData: { success: true, data: initialListing } as ApiEnvelope<PublicProperty>,
          staleTime: 30_000,
        }
      : {}),
  });
}

export function usePropertyInquiries(status?: InquiryStatus, enabled = true) {
  return useQuery({
    queryKey: keys.ownerInquiries(status),
    queryFn: () =>
      mainInstance<ApiEnvelope<PropertyInquiryPage>>({
        url: "/api/v1/property-inquiries",
        method: "GET",
        params: { page: 1, pageSize: 100, ...(status ? { status } : {}) },
      }),
    enabled,
    refetchInterval: enabled ? 30_000 : false,
    refetchOnWindowFocus: true,
  });
}

export function useReviewPropertyInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      version,
      owner_note,
    }: {
      id: string;
      status: Exclude<InquiryStatus, "PENDING">;
      version: number;
      owner_note?: string | null;
    }) =>
      mainInstance<ApiEnvelope<PropertyInquiry>>({
        url: `/api/v1/property-inquiries/${encodeURIComponent(id)}/review`,
        method: "POST",
        data: { status, version, owner_note },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["property-inquiries"] }),
  });
}
