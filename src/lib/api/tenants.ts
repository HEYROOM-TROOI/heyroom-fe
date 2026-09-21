import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse, QueryParams, Tenant } from "@/lib/types";

export const tenantsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Tenant>>("/tenants", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Tenant>>(`/tenants/${id}`),

  create: (data: Partial<Tenant>) => apiClient.post<ApiResponse<Tenant>>("/tenants", data),

  update: (id: string, data: Partial<Tenant>) =>
    apiClient.put<ApiResponse<Tenant>>(`/tenants/${id}`, data),

  delete: (id: string) => apiClient.delete(`/tenants/${id}`),
};
