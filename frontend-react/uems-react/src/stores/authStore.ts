// src/stores/authStore.ts

import { create } from "zustand";
import { persist } from "zustand/middleware";
import * as authApi from "../api/auth";
import type { User } from "../types/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: true,
      isAuthenticated: false,

      login: async (email, password) => {
        const { access_token } = await authApi.login(email, password);
        // The token is set before calling getMe so that apiRequest can attach it
        set({ accessToken: access_token });
        const me = await authApi.getMe();
        set({ user: me, isAuthenticated: true, isLoading: false });
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Called once on app mount to validate the persisted token
      hydrate: async () => {
        const token = get().accessToken;
        if (!token) {
          set({ isLoading: false });
          return;
        }
        try {
          const me = await authApi.getMe();
          set({ user: me, isAuthenticated: true, isLoading: false });
        } catch {
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: "auth-storage", // unique key in localStorage
      partialize: (state) => ({ accessToken: state.accessToken }), // only persist the token
    },
  ),
);
