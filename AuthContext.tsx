import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { User, AuthTokens } from '@/types';
import { authApi } from '@/api';
import apiClient from '@/api/client';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; tokens: AuthTokens } }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        tokens: action.payload.tokens,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    default:
      return state;
  }
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  demoLogin: (role?: 'user' | 'admin') => void;
  updateUser: (user: User) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const tokens = apiClient.getTokens();
        const savedUser = localStorage.getItem('auth_user');
        if (tokens && savedUser) {
          const user: User = JSON.parse(savedUser);
          dispatch({ type: 'LOGIN_SUCCESS', payload: { user, tokens } });
          // Re-validate with server — backend returns { user, tokens }
          try {
            const response = await authApi.getProfile();
            // Map backend UserOut fields → frontend User shape
            const serverUser = mapBackendUser(response.user);
            dispatch({ type: 'UPDATE_USER', payload: serverUser });
            localStorage.setItem('auth_user', JSON.stringify(serverUser));
          } catch {
            // Keep cached user if server is unavailable
          }
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // Backend returns { user: UserOut, tokens: TokenPair }
      const { user: backendUser, tokens } = await authApi.login({ email, password });
      const user = mapBackendUser(backendUser);
      const mappedTokens = mapTokens(tokens);
      apiClient.setTokens(mappedTokens);
      localStorage.setItem('auth_user', JSON.stringify(user));
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user, tokens: mappedTokens } });
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Login failed. Please check your credentials.';
      dispatch({ type: 'SET_ERROR', payload: msg });
      throw error;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { user: backendUser, tokens } = await authApi.register({
        name,
        email,
        password,
        confirmPassword: password,
      });
      const user = mapBackendUser(backendUser);
      const mappedTokens = mapTokens(tokens);
      apiClient.setTokens(mappedTokens);
      localStorage.setItem('auth_user', JSON.stringify(user));
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user, tokens: mappedTokens } });
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Registration failed. Please try again.';
      dispatch({ type: 'SET_ERROR', payload: msg });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      apiClient.clearTokens();
      localStorage.removeItem('auth_user');
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const updateUser = useCallback((user: User) => {
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'UPDATE_USER', payload: user });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  // ── Demo login — bypasses backend, works without MongoDB ───────────────────
  const demoLogin = useCallback((role: 'user' | 'admin' = 'user') => {
    const mockUser: User = {
      id: `demo-${role}-001`,
      name: role === 'admin' ? 'Demo Admin' : 'Demo User',
      email: role === 'admin' ? 'admin@interviewai.dev' : 'demo@interviewai.dev',
      role,
      avatar: undefined,
      isEmailVerified: true,
      interviewCount: role === 'admin' ? 42 : 12,
      averageScore: role === 'admin' ? 91 : 78,
      createdAt: new Date().toISOString(),
      preferences: { theme: 'dark', emailNotifications: true, difficulty: 'medium', preferredCategories: [] },
    };
    const mockTokens: AuthTokens = {
      accessToken: 'demo-access-token',
      refreshToken: 'demo-refresh-token',
      expiresIn: 86400,
    };
    localStorage.setItem('auth_user', JSON.stringify(mockUser));
    dispatch({ type: 'LOGIN_SUCCESS', payload: { user: mockUser, tokens: mockTokens } });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, demoLogin, updateUser, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

// ── Mapping helpers ─────────────────────────────────────────────────────────────
// The backend uses snake_case fields; the frontend User type uses camelCase.
// These helpers bridge the gap without touching either side's models.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendUser(raw: any): User {
  return {
    id: raw.id || raw._id || '',
    email: raw.email || '',
    name: raw.name || '',
    role: raw.role || 'user',
    avatar: raw.avatar_url || raw.avatar,
    isEmailVerified: raw.is_email_verified ?? true,
    interviewCount: raw.interview_count ?? 0,
    averageScore: raw.average_score ?? 0,
    createdAt: raw.created_at || new Date().toISOString(),
    preferences: {
      theme: raw.theme || raw.preferences?.theme || 'dark',
      emailNotifications: raw.preferences?.emailNotifications ?? true,
      difficulty: raw.preferred_difficulty || raw.preferences?.difficulty || 'medium',
      preferredCategories: raw.preferred_categories || raw.preferences?.preferredCategories || [],
    },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTokens(raw: any): AuthTokens {
  return {
    // Backend returns camelCase (accessToken, refreshToken) via alias_generator
    accessToken: raw.accessToken || raw.access_token || '',
    refreshToken: raw.refreshToken || raw.refresh_token || '',
    expiresIn: raw.expiresIn || raw.expires_in || 1800,
  };
}
