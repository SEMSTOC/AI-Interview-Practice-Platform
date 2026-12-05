import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthTokens } from '@/types';
import { authApi } from '@/api';
import apiClient from '@/api/client';

interface AuthStore {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      restoreSession: async () => {
        set({ isLoading: true });
        try {
          const tokens = apiClient.getTokens();
          const { user } = get();
          if (tokens && user) {
            set({ isAuthenticated: true, tokens });
            // Refresh user from server
            try {
              const response = await authApi.getProfile();
              set({ user: response.data });
            } catch {
              // Keep stored user data if server is unavailable
            }
          }
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login({ email, password });
          const { user, tokens } = response.data;
          apiClient.setTokens(tokens);
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (err: unknown) {
          const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            || 'Login failed. Please check your credentials.';
          set({ error: msg, isLoading: false });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.register({ name, email, password, confirmPassword: password });
          const { user, tokens } = response.data;
          apiClient.setTokens(tokens);
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (err: unknown) {
          const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            || 'Registration failed. Please try again.';
          set({ error: msg, isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          apiClient.clearTokens();
          set({ user: null, tokens: null, isAuthenticated: false, error: null });
        }
      },

      updateUser: (user) => set({ user }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      // Only persist user data, not loading/error states
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
