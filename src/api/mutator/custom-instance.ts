import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import baseConfig from "@configs/base";
import { getDeviceId } from "@/lib/utils/device-id";

const mainAxiosInstance = axios.create({
  baseURL: baseConfig.backendDomain,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
// Attach X-Device-Id and Authorization headers
mainAxiosInstance.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const deviceId = getDeviceId();
    if (deviceId && !config.headers["X-Device-Id"]) {
      config.headers["X-Device-Id"] = deviceId;
    }

  }

  return config;
});

mainAxiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Refresh the HttpOnly session once, then replay the original request.
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Clear auth data and redirect to login
      if (typeof window !== "undefined") {
        const isAuthPage =
          window.location.pathname.startsWith("/login") ||
          window.location.pathname.startsWith("/register") ||
          window.location.pathname.startsWith("/forgot-password") ||
          window.location.pathname.startsWith("/delete-account");

        if (!isAuthPage) {
          try {
            await mainAxiosInstance.post("/api/v1/auth/refresh", {}, { withCredentials: true });
            return mainAxiosInstance(originalRequest);
          } catch {
            localStorage.removeItem("auth-client");
            window.location.href = "/login";
          }
        }
      }
    }

    // Handle other errors
    const errorMessage =
      (error.response?.data as Record<string, unknown>)?.message ||
      error.message ||
      "An unexpected error occurred";

    return Promise.reject({
      status: error.response?.status,
      message: errorMessage,
      data: error.response?.data, // contains the full ErrorResponse shape
    });
  },
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mainInstance<T = any>(config: AxiosRequestConfig): Promise<T> {
  return mainAxiosInstance(config).then((res) => res.data);
}
