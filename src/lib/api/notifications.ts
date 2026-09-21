import { apiClient } from "./client";
import type { ApiResponse, Notification, PaginatedResponse, QueryParams } from "@/lib/types";

export const notificationsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Notification>>("/notifications", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Notification>>(`/notifications/${id}`),

  send: (data: Partial<Notification>) =>
    apiClient.post<ApiResponse<Notification>>("/notifications/send", data),

  schedule: (data: Partial<Notification>) =>
    apiClient.post<ApiResponse<Notification>>("/notifications/schedule", data),
};
