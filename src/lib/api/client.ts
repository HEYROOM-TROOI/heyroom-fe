import { mainAxiosInstance } from "@/api/mutator/custom-instance";

/**
 * Legacy API facade kept for older screens while they move to orval.
 * It deliberately shares the HttpOnly-cookie session client.
 */
export const apiClient = mainAxiosInstance;
