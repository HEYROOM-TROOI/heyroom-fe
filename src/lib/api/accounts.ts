import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse, QueryParams, User } from "@/lib/types";

export const accountsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<User>>("/accounts", { params }),

  get: (id: string) => apiClient.get<ApiResponse<User>>(`/accounts/${id}`),

  create: (data: Partial<User> & { password: string }) =>
    apiClient.post<ApiResponse<User>>("/accounts", data),

  update: (id: string, data: Partial<User>) =>
    apiClient.put<ApiResponse<User>>(`/accounts/${id}`, data),

  updatePassword: (id: string, password: string) =>
    apiClient.put(`/accounts/${id}/password`, { password }),

  delete: (id: string) => apiClient.delete(`/accounts/${id}`),
};
