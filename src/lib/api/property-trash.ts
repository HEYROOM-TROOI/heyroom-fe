import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import type { Property } from "@/api/models";
import { mainInstance } from "@/api/mutator/custom-instance";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  errors?: unknown[] | null;
}

export interface PropertyTrashPage {
  rows: Property[];
  count: number;
  page: number;
  pageSize: number;
}

const trashKey = ["property-trash"] as const;

export async function invalidateRentalPropertyData(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: trashKey }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/properties"] }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/buildings"] }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/rooms"] }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/dashboard/owner"] }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/dashboard/admin"] }),
    queryClient.invalidateQueries({ queryKey: ["/api/v1/public/listings"] }),
  ]);
}

export function usePropertyTrash(page: number, pageSize: number, search: string) {
  return useQuery({
    queryKey: [...trashKey, page, pageSize, search],
    queryFn: () =>
      mainInstance<ApiEnvelope<PropertyTrashPage>>({
        url: "/api/v1/property-trash",
        method: "GET",
        params: { page, pageSize, ...(search.trim() ? { search: search.trim() } : {}) },
      }),
    refetchOnMount: "always",
  });
}

export function useRestoreProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mainInstance<ApiEnvelope<string>>({
        url: `/api/v1/property-trash/${encodeURIComponent(id)}/restore`,
        method: "POST",
      }),
    onSuccess: async (_data, propertyId) => {
      queryClient.removeQueries({
        queryKey: [`/api/v1/properties/${propertyId}`],
        exact: true,
      });
      await invalidateRentalPropertyData(queryClient);
    },
  });
}

export function usePermanentlyDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mainInstance<ApiEnvelope<string>>({
        url: `/api/v1/property-trash/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
    onSuccess: async (_data, propertyId) => {
      queryClient.removeQueries({
        queryKey: [`/api/v1/properties/${propertyId}`],
        exact: true,
      });
      await invalidateRentalPropertyData(queryClient);
    },
  });
}
