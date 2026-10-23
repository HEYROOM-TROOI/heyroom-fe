import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/lib/types";
import { primaryRoleOf } from "@/lib/auth/user-mapper";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setAuth: (user: User) => void;
  clearAuth: () => void;
  setHydrated: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isHydrated: false,

      setAuth: (user) => {
        set({ user, isAuthenticated: true });
      },

      clearAuth: () => {
        set({ user: null, isAuthenticated: false });
      },

      setHydrated: () => set({ isHydrated: true }),

      updateUser: (updates) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user }),
      version: 2,
      migrate: (persisted) => {
        const state = persisted as Partial<AuthState> | undefined;
        if (!state?.user) return persisted;
        const roles = state.user.roles?.length ? state.user.roles : [state.user.role];
        const primaryRole = primaryRoleOf(roles, state.user.primaryRole);
        return {
          ...state,
          user: { ...state.user, roles, role: primaryRole, primaryRole },
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state?.user) state.setAuth(state.user);
        state?.setHydrated();
      },
    },
  ),
);
