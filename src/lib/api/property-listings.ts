import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { ApiEnvelope } from "@/lib/api/public-marketplace";
import type { ListingAmenity } from "@/lib/listing-amenities";

export type ManagedListingStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface ManagedListingMedia {
  /** Id of the stored file; the order and delete calls take it. */
  id: string;
  url: string;
  mime_type: string;
  is_cover: boolean;
}

export const isVideoMedia = (media: { mime_type: string }) =>
  media.mime_type.startsWith("video/");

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
  /** Set when the listing is for one room; null when it is for the whole place. */
  room_name: string | null;
  monthly_rent: number | null;
  area_m2: number | null;
  /** Visitors can open the listing now: published, and a room is still for rent. */
  publicly_visible: boolean;
  /** Cover first, then the other photos, then the videos. */
  media: ManagedListingMedia[];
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

type ListingEnvelope = ApiEnvelope<ManagedPropertyListing>;
const listingKey = (id: string) => [...managedListingsKey, "one", id] as const;
const listingUrl = (id: string) => `/api/v1/property-listings/${encodeURIComponent(id)}`;

export function useManagedPropertyListing(id: string) {
  return useQuery({
    queryKey: listingKey(id),
    queryFn: () => mainInstance<ListingEnvelope>({ url: listingUrl(id), method: "GET" }),
  });
}

/** Adding, ordering and deleting photos and videos; each one is saved at once and answers with the whole listing. */
export function useListingMedia(id: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateListings();
  const show = (next: ListingEnvelope) =>
    queryClient.setQueryData<ListingEnvelope>(listingKey(id), (current) =>
      // A photo and a video go up side by side: the older answer must not hide the newer one.
      (current?.data?.updated_at ?? "") > (next.data?.updated_at ?? "") ? current : next,
    );
  const change = (config: Parameters<typeof mainInstance>[0]) =>
    mainInstance<ListingEnvelope>({
      ...config,
      url: `${listingUrl(id)}/media${config.url ?? ""}`,
    });
  const settle = { onSuccess: show, onSettled: invalidate };

  const add = useMutation({
    mutationFn: ({
      file,
      onProgress,
    }: {
      file: File;
      onProgress: (share: number) => void;
    }) => {
      const data = new FormData();
      data.append("file", file);
      return change({
        method: "POST",
        data,
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: ({ loaded, total }) => onProgress(total ? loaded / total : 0),
      });
    },
    ...settle,
  });
  const order = useMutation({
    mutationFn: (fileIds: string[]) => change({ method: "PUT", data: { file_ids: fileIds } }),
    // The tiles move under the finger; a refused order comes back with the refetch.
    onMutate: (fileIds) =>
      queryClient.setQueryData<ListingEnvelope>(listingKey(id), (current) => {
        if (!current?.data) return current;
        const place = (media: ManagedListingMedia) => fileIds.indexOf(media.id);
        const media = [...current.data.media]
          .sort((a, b) => place(a) - place(b))
          .map((item, index) => ({ ...item, is_cover: index === 0 && !isVideoMedia(item) }));
        return { ...current, data: { ...current.data, media } };
      }),
    ...settle,
  });
  const remove = useMutation({
    mutationFn: (fileId: string) =>
      change({ method: "DELETE", url: `/${encodeURIComponent(fileId)}` }),
    ...settle,
  });
  return { add, order, remove };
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
