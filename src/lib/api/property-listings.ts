import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { ApiEnvelope } from "@/lib/api/public-marketplace";
import type { ListingAmenity } from "@/lib/listing-amenities";

export type ManagedListingStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface ManagedPropertyListing {
  id: string;
  property_id: string;
  slug: string;
  title: string;
  description: string | null;
  available_from: string | null;
  status: ManagedListingStatus;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  contact_zalo: string | null;
  amenities: ListingAmenity[];
  show_utility_prices: boolean;
  created_at: string;
  updated_at: string;
  property_name: string;
  owner_name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  vacant_room_count: number;
  public_room_count: number;
  owner_id: string | null;
  /** Set while HeyRoom has taken the listing down. */
  removed_at: string | null;
  removed_reason: string | null;
}

export interface ManagedPropertyListingPage {
  count: number;
  rows: ManagedPropertyListing[];
  page: number;
  pageSize: number;
}

export interface ManagedListingInput {
  property_id: string;
  title: string;
  description?: string | null;
  available_from?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  contact_phone?: string | null;
  contact_email?: string | null;
  contact_zalo?: string | null;
  amenities?: ListingAmenity[];
  show_utility_prices?: boolean;
  status: "DRAFT" | "PUBLISHED";
}

const managedListingsKey = ["managed-property-listings"] as const;

export function useManagedPropertyListings(
  params: {
    page: number;
    pageSize: number;
    q?: string;
    status?: ManagedListingStatus;
    property_ids?: string;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: [...managedListingsKey, params],
    queryFn: () =>
      mainInstance<ApiEnvelope<ManagedPropertyListingPage>>({
        url: "/api/v1/property-listings",
        method: "GET",
        params,
      }),
    enabled,
  });
}

function useInvalidateListings() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: managedListingsKey }),
      queryClient.invalidateQueries({ queryKey: ["public-properties"] }),
    ]);
  };
}

export function useCreateManagedPropertyListing() {
  const invalidate = useInvalidateListings();
  return useMutation({
    mutationFn: (data: ManagedListingInput) =>
      mainInstance<ApiEnvelope<ManagedPropertyListing>>({
        url: "/api/v1/property-listings",
        method: "POST",
        data,
      }),
    onSuccess: invalidate,
  });
}

export function useUpdateManagedPropertyListing() {
  const invalidate = useInvalidateListings();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Omit<ManagedListingInput, "property_id">> & {
        status?: ManagedListingStatus;
      };
    }) =>
      mainInstance<ApiEnvelope<ManagedPropertyListing>>({
        url: `/api/v1/property-listings/${encodeURIComponent(id)}`,
        method: "PATCH",
        data,
      }),
    onSuccess: invalidate,
  });
}
