import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse, Post, QueryParams } from "@/lib/types";

export const postsApi = {
  list: (params?: QueryParams) => apiClient.get<PaginatedResponse<Post>>("/posts", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Post>>(`/posts/${id}`),

  create: (data: Partial<Post>) => apiClient.post<ApiResponse<Post>>("/posts", data),

  update: (id: string, data: Partial<Post>) =>
    apiClient.put<ApiResponse<Post>>(`/posts/${id}`, data),

  publish: (id: string) => apiClient.post<ApiResponse<Post>>(`/posts/${id}/publish`),

  archive: (id: string) => apiClient.post<ApiResponse<Post>>(`/posts/${id}/archive`),

  delete: (id: string) => apiClient.delete(`/posts/${id}`),
};
