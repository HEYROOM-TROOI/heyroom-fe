import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { ApiEnvelope } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";

/** Who the commenter is, plus a word earned by the average stars they received (BE `reviewLabel.ts`). */
export type ReviewLabel =
  | "ADMIN"
  | "OWNER"
  | "OWNER_FRIENDLY"
  | "OWNER_TRUSTED"
  | "TENANT"
  | "TENANT_FRIENDLY"
  | "TENANT_TRUSTED";

export interface ListingReviewReply {
  id: string;
  rating: number | null;
  comment: string | null;
  created_at: string;
  edited: boolean;
  author_name: string | null;
  label: ReviewLabel | null;
  is_mine: boolean;
  can_delete: boolean;
}
export interface ListingReview extends ListingReviewReply {
  replies: ListingReviewReply[];
}
export interface OwnRating {
  id: string;
  rating: number;
  comment: string | null;
}
interface ListingReviewPage {
  /** `stars[0]` = people who gave 1 star … `stars[4]` = 5 stars. */
  summary: { average: number | null; count: number; stars: number[] };
  can_rate: boolean;
  my_rating: OwnRating | null;
  count: number;
  rows: ListingReview[];
  page: number;
  pageSize: number;
}
export interface RentedListing {
  listing_id: string;
  title: string;
  property_name: string;
  room_name: string;
  my_rating: OwnRating | null;
}
export interface ReviewInput {
  rating: number | null;
  comment: string | null;
}

const PAGE_SIZE = 10;
const root = ["listing-reviews"] as const;

export function useListingReviews(listingId: string | undefined) {
  // The answer differs per person (own rows, may they rate), so signing in or out asks again.
  const userId = useAuthStore((state) => state.user?.id);
  return useInfiniteQuery({
    queryKey: [...root, "list", listingId, userId ?? "guest"],
    initialPageParam: 1,
    enabled: Boolean(listingId),
    queryFn: ({ pageParam: page, signal }) =>
      mainInstance<ApiEnvelope<ListingReviewPage>>({
        url: "/api/v1/listing-reviews",
        method: "GET",
        params: { listing_id: listingId, page, pageSize: PAGE_SIZE },
        signal,
      }),
    getNextPageParam: (last) =>
      last.data && last.data.page * last.data.pageSize < last.data.count
        ? last.data.page + 1
        : undefined,
  });
}

/** Rooms the signed-in person lives or lived in; their public page is hidden while the room is taken. */
export function useRentedListings(enabled: boolean) {
  return useQuery({
    queryKey: [...root, "my-rooms"],
    enabled,
    queryFn: ({ signal }) =>
      mainInstance<ApiEnvelope<RentedListing[]>>({
        url: "/api/v1/listing-reviews/my-rooms",
        method: "GET",
        signal,
      }),
  });
}

/** With `id`: edit that review. Without: a new one, or a reply when `parentId` is given. */
export function useSaveReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      listingId,
      parentId,
      ...input
    }: ReviewInput & { id?: string; listingId: string; parentId?: string }) =>
      mainInstance<ApiEnvelope<{ id: string }>>(
        id
          ? { url: `/api/v1/listing-reviews/${id}`, method: "PATCH", data: input }
          : {
              url: "/api/v1/listing-reviews",
              method: "POST",
              data: {
                listing_id: listingId,
                ...(parentId ? { parent_id: parentId } : {}),
                ...input,
              },
            },
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: root }),
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mainInstance<ApiEnvelope<{ id: string }>>({
        url: `/api/v1/listing-reviews/${id}`,
        method: "DELETE",
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: root }),
  });
}

type TenantRating = { can_rate: boolean; rating: number | null };
const tenantRatingKey = (residentId: string) => ["tenant-rating", residentId] as const;

export function useTenantRating(residentId: string, enabled: boolean) {
  return useQuery({
    queryKey: tenantRatingKey(residentId),
    enabled,
    queryFn: ({ signal }) =>
      mainInstance<ApiEnvelope<TenantRating>>({
        url: `/api/v1/residents/${residentId}/rating`,
        method: "GET",
        signal,
      }),
  });
}

export function useRateTenant(residentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rating: number) =>
      mainInstance<ApiEnvelope<TenantRating>>({
        url: `/api/v1/residents/${residentId}/rating`,
        method: "PUT",
        data: { rating },
      }),
    onSuccess: (response) => queryClient.setQueryData(tenantRatingKey(residentId), response),
  });
}
