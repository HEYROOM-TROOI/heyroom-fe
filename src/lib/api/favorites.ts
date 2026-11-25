import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { FavoriteListingItem } from "@/api/models/favoriteListingItem";
import type { ApiEnvelope } from "@/lib/api/public-marketplace";

/**
 * BE contract: `listing` is the public DTO while the saved listing is still
 * public/available, otherwise null (row keeps only id + generic status).
 * Generated `FavoriteListingItem.listing` already carries that `| null`.
 */
export type FavoriteRow = FavoriteListingItem;

export interface FavoritePage {
  count: number;
  rows: FavoriteRow[];
  page: number;
  pageSize: number;
}

export interface FavoriteStatusFlag {
  listing_id: string;
  is_favorite: boolean;
}

// Private per-account data: keys live under the ["favorites"] root so the
// logout/account-switch `queryClient.clear()` drops them with the session.
const keys = {
  all: ["favorites"] as const,
  list: (page: number, pageSize: number) => ["favorites", "list", page, pageSize] as const,
  status: (idsKey: string) => ["favorites", "status", idsKey] as const,
};

export const MAX_FAVORITE_BATCH_IDS = 50;

export async function listFavoriteListings(page = 1, pageSize = 12) {
  return mainInstance<ApiEnvelope<FavoritePage>>({
    url: "/api/v1/favorites",
    method: "GET",
    params: { page, pageSize },
  });
}

export async function getFavoriteStatuses(listingIds: string[]) {
  const unique = [...new Set(listingIds)].slice(0, MAX_FAVORITE_BATCH_IDS);
  if (!unique.length)
    return { success: true, data: { favorites: [] as FavoriteStatusFlag[] } } as ApiEnvelope<{
      favorites: FavoriteStatusFlag[];
    }>;
  return mainInstance<ApiEnvelope<{ favorites: FavoriteStatusFlag[] }>>({
    url: "/api/v1/favorites/status",
    method: "GET",
    params: { listing_ids: unique.join(",") },
  });
}

export async function addFavoriteListing(listingId: string) {
  return mainInstance<ApiEnvelope<FavoriteStatusFlag>>({
    url: "/api/v1/favorites",
    method: "POST",
    data: { listing_id: listingId },
  });
}

export async function removeFavoriteListing(listingId: string) {
  return mainInstance<ApiEnvelope<FavoriteStatusFlag>>({
    url: `/api/v1/favorites/${encodeURIComponent(listingId)}`,
    method: "DELETE",
  });
}

function favoriteStatusOptions(listingIds: string[], enabled: boolean) {
  const idsKey = [...listingIds].sort().join(",");
  return {
    queryKey: keys.status(idsKey),
    queryFn: () => getFavoriteStatuses(listingIds),
    enabled: enabled && listingIds.length > 0,
    staleTime: 30_000,
  };
}

/** Batch heart flags for one result page — one request, never per-card. */
export function useFavoriteStatuses(listingIds: string[], enabled: boolean) {
  return useQuery(favoriteStatusOptions(listingIds, enabled));
}

export function useFavoriteStatusBatches(batches: string[][], enabled: boolean) {
  return useQueries({
    queries: enabled ? batches.map((ids) => favoriteStatusOptions(ids, true)) : [],
    combine: (results) => results.flatMap((result) => result.data?.data?.favorites ?? []),
  });
}

export function useFavoriteListings(page = 1, pageSize = 12, enabled = true) {
  return useQuery({
    queryKey: keys.list(page, pageSize),
    queryFn: () => listFavoriteListings(page, pageSize),
    enabled,
  });
}

function useFavoriteMutation() {
  const queryClient = useQueryClient();
  const invalidateAll = () => queryClient.invalidateQueries({ queryKey: keys.all });
  return { invalidateAll };
}

export function useAddFavorite() {
  const { invalidateAll } = useFavoriteMutation();
  return useMutation({
    mutationFn: (listingId: string) => addFavoriteListing(listingId),
    onSuccess: invalidateAll,
    onError: invalidateAll,
  });
}

export function useRemoveFavorite() {
  const { invalidateAll } = useFavoriteMutation();
  return useMutation({
    mutationFn: (listingId: string) => removeFavoriteListing(listingId),
    onSuccess: invalidateAll,
    onError: invalidateAll,
  });
}
