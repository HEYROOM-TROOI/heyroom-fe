import { apiClient } from "./client";
import type { ApiResponse, Invoice, PaginatedResponse, QueryParams } from "@/lib/types";

export const invoicesApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Invoice>>("/invoices", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Invoice>>(`/invoices/${id}`),

  create: (data: Partial<Invoice>) => apiClient.post<ApiResponse<Invoice>>("/invoices", data),

  update: (id: string, data: Partial<Invoice>) =>
    apiClient.put<ApiResponse<Invoice>>(`/invoices/${id}`, data),

  markPaid: (id: string, paymentMethod: string) =>
    apiClient.post<ApiResponse<Invoice>>(`/invoices/${id}/pay`, { paymentMethod }),

  cancel: (id: string) => apiClient.post<ApiResponse<Invoice>>(`/invoices/${id}/cancel`),

  delete: (id: string) => apiClient.delete(`/invoices/${id}`),
};
