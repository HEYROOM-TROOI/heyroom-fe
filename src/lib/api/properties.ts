import { apiClient } from "./client";
import type {
  ApiResponse,
  Apartment,
  Bed,
  Building,
  PaginatedResponse,
  QueryParams,
  Room,
} from "@/lib/types";

export const buildingsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Building>>("/buildings", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Building>>(`/buildings/${id}`),

  create: (data: Partial<Building>) =>
    apiClient.post<ApiResponse<Building>>("/buildings", data),

  update: (id: string, data: Partial<Building>) =>
    apiClient.put<ApiResponse<Building>>(`/buildings/${id}`, data),

  delete: (id: string) => apiClient.delete(`/buildings/${id}`),
};

export const apartmentsApi = {
  list: (params?: QueryParams) =>
    apiClient.get<PaginatedResponse<Apartment>>("/apartments", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Apartment>>(`/apartments/${id}`),

  create: (data: Partial<Apartment>) =>
    apiClient.post<ApiResponse<Apartment>>("/apartments", data),

  update: (id: string, data: Partial<Apartment>) =>
    apiClient.put<ApiResponse<Apartment>>(`/apartments/${id}`, data),

  delete: (id: string) => apiClient.delete(`/apartments/${id}`),
};

export const roomsApi = {
  list: (params?: QueryParams) => apiClient.get<PaginatedResponse<Room>>("/rooms", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Room>>(`/rooms/${id}`),

  create: (data: Partial<Room>) => apiClient.post<ApiResponse<Room>>("/rooms", data),

  update: (id: string, data: Partial<Room>) =>
    apiClient.put<ApiResponse<Room>>(`/rooms/${id}`, data),

  delete: (id: string) => apiClient.delete(`/rooms/${id}`),
};

export const bedsApi = {
  list: (params?: QueryParams) => apiClient.get<PaginatedResponse<Bed>>("/beds", { params }),

  get: (id: string) => apiClient.get<ApiResponse<Bed>>(`/beds/${id}`),

  create: (data: Partial<Bed>) => apiClient.post<ApiResponse<Bed>>("/beds", data),

  update: (id: string, data: Partial<Bed>) =>
    apiClient.put<ApiResponse<Bed>>(`/beds/${id}`, data),

  delete: (id: string) => apiClient.delete(`/beds/${id}`),
};
