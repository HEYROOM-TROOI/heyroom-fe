/**
 * Auth service — Login, register, refresh, me
 */

import { api } from './api';
import { STORAGE_KEYS } from '@/constants/config';

export interface LoginDto {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'owner' | 'staff' | 'tenant';
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const AuthService = {
  async login(dto: LoginDto): Promise<AuthResponse> {
    const response = await api.post<{ data: AuthResponse }>('/auth/login', dto);
    this.setTokens(response.data.data);
    return response.data.data;
  },

  async register(dto: { email: string; password: string; fullName: string }): Promise<AuthResponse> {
    const response = await api.post<{ data: AuthResponse }>('/auth/register', dto);
    this.setTokens(response.data.data);
    return response.data.data;
  },

  async me(): Promise<{ user: User }> {
    const response = await api.get<{ data: { user: User } }>('/auth/me');
    return response.data.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore errors
    }
    this.clearTokens();
  },

  setTokens(data: { accessToken: string; refreshToken: string }): void {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);
  },

  clearTokens(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  isAuthenticated(): boolean {
    return typeof window !== 'undefined' && !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  getStoredUser(): User | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  },
};
