import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import baseConfig from "@configs/base";
import { useAuthStore } from "@/lib/stores/auth.store";
import { getDeviceId } from "@/lib/utils/device-id";

export const mainAxiosInstance = axios.create({
  baseURL: baseConfig.backendDomain,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const CSRF_ENDPOINT = "/api/v1/auth/csrf";
const REFRESH_ENDPOINT = "/api/v1/auth/refresh";
const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);
let refreshPromise: Promise<void> | null = null;

function getCookieValue(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const encodedName = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(encodedName) || part.startsWith(`${name}=`));
  if (!cookie) return undefined;
  const separator = cookie.indexOf("=");
  return separator >= 0 ? decodeURIComponent(cookie.slice(separator + 1)) : undefined;
}

function isRefreshRequest(url?: string): boolean {
  return Boolean(url?.split("?")[0].endsWith(REFRESH_ENDPOINT));
}

// The assistant also serves visitors who never signed in. Their 401 means the guest cookie is gone, so there is
// no session to refresh and no reason to send them to the login page; the chat starts over instead.
function isGuestAssistantRequest(url?: string): boolean {
  return Boolean(url?.includes("/api/v1/ai/")) && !useAuthStore.getState().isAuthenticated;
}

async function getCsrfToken(): Promise<string | undefined> {
  const response = await mainAxiosInstance.get<{
    data?: { csrf_token?: string } | null;
  }>(CSRF_ENDPOINT, { withCredentials: true });

  return response.data.data?.csrf_token ?? getCookieValue("csrf_token");
}

async function refreshSession(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const csrfToken = await getCsrfToken();
      await mainAxiosInstance.post(
        REFRESH_ENDPOINT,
        {},
        {
          withCredentials: true,
          ...(csrfToken ? { headers: { "X-CSRF-Token": csrfToken } } : {}),
        },
      );
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

/** The server answered that this session is over. A dropped connection or a server fault says nothing about it. */
export function isSignedOutError(error: unknown): boolean {
  const status = (error as { status?: number } | null)?.status;
  return status !== undefined && status >= 400 && status < 500 && status !== 408 && status !== 429;
}

function clearAuthSession(): void {
  useAuthStore.getState().clearAuth();
}

mainAxiosInstance.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const deviceId = getDeviceId();
    if (deviceId && !config.headers["X-Device-Id"]) {
      config.headers["X-Device-Id"] = deviceId;
    }

    const method = config.method?.toLowerCase();
    const csrfToken = getCookieValue("csrf_token");
    if (method && UNSAFE_METHODS.has(method) && csrfToken && !isRefreshRequest(config.url)) {
      if (!config.headers["X-CSRF-Token"]) {
        config.headers["X-CSRF-Token"] = csrfToken;
      }
    }
  }

  return config;
});

mainAxiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & {
      _retry?: boolean;
    }) | undefined;
    const requestUrl = originalRequest?.url;

    // Refresh the HttpOnly session once, then replay the original request.
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshRequest(requestUrl) &&
      !isGuestAssistantRequest(requestUrl)
    ) {
      originalRequest._retry = true;

      // Clear auth data and redirect to login
      if (typeof window !== "undefined") {
        // The address always starts with the language: /vi/login.
        const isAuthPage = /^\/(vi|en)?\/?(login|register|forgot-password|delete-account)(\/|$)/.test(
          window.location.pathname,
        );

        if (!isAuthPage) {
          try {
            await refreshSession();
            const csrfToken = getCookieValue("csrf_token");
            if (csrfToken) {
              originalRequest.headers["X-CSRF-Token"] = csrfToken;
            }
            return mainAxiosInstance(originalRequest);
          } catch (refreshError) {
            if (!isSignedOutError(refreshError)) return Promise.reject(refreshError);
            clearAuthSession();
            window.location.assign("/login");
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
export function mainInstance<T = unknown>(config: AxiosRequestConfig): Promise<T> {
  return mainAxiosInstance(config).then((res) => res.data);
}
