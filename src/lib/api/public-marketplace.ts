import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import baseConfig from "@configs/base";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}
export interface PublicPropertyRoom {
  id: string;
  name: string;
  code: string;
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
}
export interface PropertyInquiryPage {
  count: number;
  rows: PropertyInquiry[];
  page: number;
  pageSize: number;
}

const keys = {
  publicProperties: (city?: string) => ["public-properties", city ?? ""] as const,
  publicProperty: (id: string) => ["public-property", id] as const,
  ownerInquiries: (status?: InquiryStatus) => ["property-inquiries", status ?? ""] as const,
};

export function publicListingMediaUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
}

export async function listPublicListings(city?: string) {
  return mainInstance<ApiEnvelope<PublicPropertyPage>>({
    url: "/api/v1/public/listings",
    method: "GET",
    params: { page: 1, pageSize: 50, ...(city ? { city } : {}) },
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

export function usePublicListings(city?: string) {
  return useQuery({
    queryKey: keys.publicProperties(city),
    queryFn: () => listPublicListings(city),
  });
}

export function usePublicListing(slug: string) {
  return useQuery({
    queryKey: keys.publicProperty(slug),
    queryFn: () => getPublicListing(slug),
    enabled: Boolean(slug),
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
