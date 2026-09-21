import { apiClient } from "./client";
import type { ApiResponse, Incident, PaginatedResponse, QueryParams } from "@/lib/types";

export const incidentsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Incident>>("/incidents", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Incident>>(`/incidents/${id}`),

  update: (id: string, data: Partial<Incident>) =>
    apiClient.put<ApiResponse<Incident>>(`/incidents/${id}`, data),

  assign: (id: string, assignedToId: string) =>
    apiClient.post<ApiResponse<Incident>>(`/incidents/${id}/assign`, { assignedToId }),

  updateStatus: (id: string, status: Incident["status"], note?: string) =>
    apiClient.post<ApiResponse<Incident>>(`/incidents/${id}/status`, { status, note }),
};
