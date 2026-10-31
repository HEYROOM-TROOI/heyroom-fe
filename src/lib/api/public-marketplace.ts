import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { PropertyInquiry } from "@/api/models/propertyInquiry";
import type { PropertyInquiryStatus } from "@/api/models/propertyInquiryStatus";
import type { PropertyInquiryType } from "@/api/models/propertyInquiryType";
import type { PublicListingMedia } from "@/api/models/publicListingMedia";
import type { PublicPropertyInquiryCreateBody } from "@/api/models/publicPropertyInquiryCreateBody";
import type { PublicPropertyInquiryReceiptData } from "@/api/models/publicPropertyInquiryReceiptData";
import type { PublicPropertyListing } from "@/api/models/publicPropertyListing";
import type { PublicPropertyRoom } from "@/api/models/publicPropertyRoom";
import baseConfig from "@configs/base";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}
export type { PublicListingMedia, PublicPropertyRoom };
export type PublicProperty = PublicPropertyListing;
export interface PublicPropertyPage {
  count: number;
  rows: PublicProperty[];
  page: number;
  pageSize: number;
}
export type InquiryType = PropertyInquiryType;
export type InquiryStatus = PropertyInquiryStatus;
export type { PropertyInquiry };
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

export async function createPublicPropertyInquiry(data: PublicPropertyInquiryCreateBody) {
  return mainInstance<ApiEnvelope<PublicPropertyInquiryReceiptData>>({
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
