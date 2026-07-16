import * as React from 'react';
import { api, clearToken, getToken, setToken } from '@/lib/api';
import { queryClient } from '@/lib/query-client';
import type { AdminUser } from '@/types';

interface AuthContextValue {
  user: AdminUser | null;
  isAuthenticated: boolean;
  /** True only during the initial "am I logged in?" check on app load. */
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  /** Replace the cached user, e.g. after a profile edit. */
  updateUser: (user: AdminUser) => void;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AdminUser | null>(null);
  const [isInitializing, setIsInitializing] = React.useState(true);

  // On load: if a token is present, verify it and hydrate the user.
  React.useEffect(() => {
    let cancelled = false;
    const token = getToken();
    if (!token) {
      setIsInitializing(false);
      return;
    }
    api.auth
      .me()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        clearToken();
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Any 401 from the API layer forces a logout so ProtectedRoute redirects.
  React.useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      queryClient.clear();
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    const res = await api.auth.login(email, password);
    setToken(res.accessToken);
    setUser(res.user);
  }, []);

  const logout = React.useCallback(() => {
    clearToken();
    setUser(null);
    queryClient.clear();
  }, []);

  const updateUser = React.useCallback((next: AdminUser) => {
    setUser(next);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isInitializing,
      login,
      logout,
      updateUser,
    }),
    [user, isInitializing, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
