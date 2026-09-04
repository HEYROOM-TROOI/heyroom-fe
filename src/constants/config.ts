/**
 * FRONTEND CONSTANTS
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws';

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'HeyRoom';
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0';

/**
 * Storage keys
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
} as const;
