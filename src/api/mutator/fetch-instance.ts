import type { AxiosRequestConfig } from "axios";
import { mainAxiosInstance } from "./custom-instance";

/**
 * Backward-compatible mutator for older generated clients.
 * Keep one cookie-session interceptor for every API caller.
 */
export function fetchInstance(config: AxiosRequestConfig) {
  return mainAxiosInstance(config);
}
