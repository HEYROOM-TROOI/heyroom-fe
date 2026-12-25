import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";
import type { ApiEnvelope } from "@/lib/api/public-marketplace";

export type AccountStatus = "active" | "inactive" | "suspended" | "pending_verification";

export interface AdminUser {
  id: string;
  email: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  status: AccountStatus;
  roles: string[];
  created_at: string | null;
  suspended_at: string | null;
  suspended_reason: string | null;
}

const adminUsersKey = ["admin-users"] as const;

export function useAdminUsers(params: {
  page: number;
  pageSize: number;
  search?: string;
  status?: AccountStatus;
}) {
  return useQuery({
    queryKey: [...adminUsersKey, params],
    queryFn: ({ signal }) =>
      mainInstance<ApiEnvelope<{ count: number; rows: AdminUser[] }>>({
        url: "/api/v1/admin/users",
        method: "GET",
        params,
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}

/** Lock (with a reason the person sees at sign-in) or unlock an account. */
export function useSetAccountStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string | null }) =>
      mainInstance<ApiEnvelope<{ id: string; status: AccountStatus }>>({
        url: `/api/v1/admin/users/${encodeURIComponent(id)}/status`,
        method: "POST",
        data: reason === null ? { action: "RESTORE" } : { action: "SUSPEND", reason },
      }),
    // The state shows in the directory, the staff table and the public listings: refresh what is on screen.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

/** Take a published listing down (with a reason the landlord sees) or let it be published again. */
export function useModerateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string | null }) =>
      mainInstance<ApiEnvelope<unknown>>({
        url: `/api/v1/admin/property-listings/${encodeURIComponent(id)}/moderation`,
        method: "POST",
        data: reason === null ? { action: "RESTORE" } : { action: "TAKE_DOWN", reason },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["managed-property-listings"] }),
  });
}
