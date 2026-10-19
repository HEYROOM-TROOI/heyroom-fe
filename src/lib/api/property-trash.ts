import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

export function usePropertyTrash(page: number, pageSize: number, search: string) {
  return useQuery({
    queryKey: [...trashKey, page, pageSize, search],
    queryFn: () =>
      mainInstance<ApiEnvelope<PropertyTrashPage>>({
        url: "/api/v1/property-trash",
        method: "GET",
        params: { page, pageSize, ...(search.trim() ? { search: search.trim() } : {}) },
      }),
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
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: trashKey }),
        queryClient.invalidateQueries({ queryKey: ["property"] }),
      ]);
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trashKey }),
  });
}
