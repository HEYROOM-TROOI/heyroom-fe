import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import { getPublicListingRecommendations } from "@/api/endpoints/public-listing";
import type { PropertyInquiry } from "@/api/models/propertyInquiry";
import type { PropertyInquiryStatus } from "@/api/models/propertyInquiryStatus";
import type { PropertyInquiryType } from "@/api/models/propertyInquiryType";
import type { PublicListingMedia } from "@/api/models/publicListingMedia";
import type { PublicPropertyInquiryCreateBody } from "@/api/models/publicPropertyInquiryCreateBody";
import type { PublicPropertyInquiryReceiptData } from "@/api/models/publicPropertyInquiryReceiptData";
import type { PublicPropertyListing } from "@/api/models/publicPropertyListing";
import type { PublicPropertyRoom } from "@/api/models/publicPropertyRoom";
import type { ListingAmenity, ListingHighlight } from "@/lib/listing-amenities";
import { citiesOf, cityBadges, type ListingFacet } from "@/lib/home/facets";
import baseConfig from "@configs/base";
import {
  INITIAL_LISTING_BATCH_SIZE,
  NEXT_LISTING_BATCH_SIZE,
} from "@/lib/public-listing-pagination";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}
export type { PublicListingMedia, PublicPropertyRoom };
/** Owner card on the listing detail (full phone via `getPublicListingContact`). */
export interface PublicListingOwner {
  display_name: string;
  member_since: number | null;
  verified: boolean;
  phone_masked: string | null;
  has_zalo: boolean;
}
/** Another published room of the same place; `slug` is the listing to open for it. */
export type PublicOtherRoom = PublicPropertyRoom & { slug: string; cover_url: string | null };
/** The owner and the fields below come only with the detail of one listing. */
export type PublicProperty = PublicPropertyListing & {
  owner?: PublicListingOwner | null;
  amenities?: ListingAmenity[];
  highlights?: ListingHighlight[];
  other_rooms?: PublicOtherRoom[];
};

/** Signed-in visitors only; audited and rate-limited by the backend. */
export function getPublicListingContact(slug: string) {
  return mainInstance<{
    success: boolean;
    data?: { phone: string | null; zalo: string | null; email: string | null } | null;
  }>({ url: `/api/v1/public/listings/${encodeURIComponent(slug)}/contact`, method: "GET" });
}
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
  publicMapProperties: (filters: PublicListingFilters) =>
    [
      "public-map-properties",
      filters.q?.trim() ?? "",
      filters.city?.trim() ?? "",
      filters.district?.trim() ?? "",
      filters.ward?.trim() ?? "",
      filters.property_type ?? "",
      filters.property_types ?? "",
      filters.min_rent ?? null,
      filters.max_rent ?? null,
      filters.min_area ?? null,
      filters.max_area ?? null,
    ] as const,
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
  property_types?: string;
  min_rent?: number;
  max_rent?: number;
  min_area?: number;
  max_area?: number;
  page?: number;
  pageSize?: number;
  offset?: number;
}

export function publicListingMediaUrl(url: string): string {
  return new URL(url, baseConfig.backendDomain).toString();
}

export async function listPublicListings(
  filters: PublicListingFilters = {},
  signal?: AbortSignal,
) {
  return mainInstance<ApiEnvelope<PublicPropertyPage>>({
    url: "/api/v1/public/listings",
    method: "GET",
    signal,
    params: {
      offset: filters.offset,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 12,
      ...(filters.q?.trim() ? { q: filters.q.trim() } : {}),
      ...(filters.city?.trim() ? { city: filters.city.trim() } : {}),
      ...(filters.district?.trim() ? { district: filters.district.trim() } : {}),
      ...(filters.ward?.trim() ? { ward: filters.ward.trim() } : {}),
      ...(filters.property_type ? { property_type: filters.property_type } : {}),
      ...(filters.property_types ? { property_types: filters.property_types } : {}),
      ...(filters.min_rent !== undefined ? { min_rent: filters.min_rent } : {}),
      ...(filters.max_rent !== undefined ? { max_rent: filters.max_rent } : {}),
      ...(filters.min_area !== undefined ? { min_area: filters.min_area } : {}),
      ...(filters.max_area !== undefined ? { max_area: filters.max_area } : {}),
    },
  });
}

export function useNearbyListings(input: {
  latitude: number;
  longitude: number;
  limit: number;
}) {
  return useQuery({
    queryKey: ["public-listing-nearby", input],
    queryFn: ({ signal }) => getPublicListingRecommendations(input, signal),
    staleTime: 30_000,
    // A precise position is not worth keeping once the row is closed.
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

async function listAllPublicListings(filters: PublicListingFilters = {}) {
  const pageSize = 50;
  const firstPage = await listPublicListings({ ...filters, page: 1, pageSize });
  const firstData = firstPage.data;
  if (!firstData || firstData.count <= firstData.rows.length) return firstPage;

  const pageCount = Math.ceil(firstData.count / pageSize);
  const remainingPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      listPublicListings({ ...filters, page: index + 2, pageSize }),
    ),
  );
  const remainingRows = remainingPages.flatMap((response, index) => {
    if (!response.data) {
      throw new Error(`Public listing map response for page ${index + 2} is empty`);
    }
    return response.data.rows;
  });

  return {
    ...firstPage,
    data: {
      ...firstData,
      rows: [...firstData.rows, ...remainingRows],
      pageSize: firstData.count,
    },
  };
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
    placeholderData: keepPreviousData,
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

export function useInfinitePublicListings(
  filters: PublicListingFilters,
  initialPage?: PublicPropertyPage,
) {
  return useInfiniteQuery({
    queryKey: ["public-listings-feed", filters],
    initialPageParam: 0,
    initialData: initialPage ? { pages: [initialPage], pageParams: [0] } : undefined,
    staleTime: 30_000,
    refetchOnMount: false,
    refetchOnReconnect: false,
    placeholderData: keepPreviousData,
    queryFn: async ({ pageParam: offset, signal }) => {
      const response = await listPublicListings(
        {
          ...filters,
          offset,
          pageSize: offset === 0 ? INITIAL_LISTING_BATCH_SIZE : NEXT_LISTING_BATCH_SIZE,
        },
        signal,
      );
      if (!response.data) throw new Error("Missing public listings data");
      return response.data;
    },
    getNextPageParam: (lastPage, _pages, offset) => {
      const nextOffset = offset + lastPage.rows.length;
      return lastPage.rows.length && nextOffset < lastPage.count ? nextOffset : undefined;
    },
  });
}

/** Open listings and menu badge per short city name; `undefined` until the numbers are known. */
export function useListingCities() {
  return useQuery({
    queryKey: ["public-listing-facets"],
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const response = await mainInstance<ApiEnvelope<ListingFacet[]>>({
        url: "/api/v1/public/listings/facets",
        method: "GET",
        signal,
      });
      if (!response.data) throw new Error("Missing listing counts");
      const cities = citiesOf(response.data);
      return {
        counts: new Map(cities.map(({ city, count }) => [city, count])),
        badges: cityBadges(cities),
      };
    },
  }).data;
}

/** How many open listings cost at most `maxRent`; the last number stays while the next one loads. */
export function usePublicListingCount(maxRent?: number) {
  return useQuery({
    queryKey: ["public-listing-count", maxRent ?? null],
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const response = await listPublicListings({ max_rent: maxRent, pageSize: 1 }, signal);
      if (!response.data) throw new Error("Missing listing count");
      return response.data.count;
    },
  }).data;
}

export function usePublicListingsForMap(filters: PublicListingFilters, enabled: boolean) {
  return useQuery({
    placeholderData: keepPreviousData,
    queryKey: keys.publicMapProperties(filters),
    queryFn: () => listAllPublicListings(filters),
    enabled,
    staleTime: 30_000,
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
