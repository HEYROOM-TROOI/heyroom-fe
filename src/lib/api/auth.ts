import { apiClient } from "./client";
import type { ApiResponse, AuthSession } from "@/lib/types";

interface LoginPayload {
  email: string;
  password: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<AuthSession>>("/api/v1/auth/login/web", payload),

  logout: () => apiClient.post("/auth/logout"),

  me: () => apiClient.get<ApiResponse<AuthSession["user"]>>("/auth/me"),

  refreshToken: (refreshToken: string) =>
    apiClient.post<ApiResponse<Pick<AuthSession, "accessToken" | "refreshToken">>>(
      "/auth/refresh",
      { refreshToken },
    ),
};
