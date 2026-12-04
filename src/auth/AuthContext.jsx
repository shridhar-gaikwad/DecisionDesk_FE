import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { setUnauthorizedHandler } from '../api/client.js';
import { authApi } from '../api/endpoints.js';
import { tokenStore } from './tokenStore.js';

const AuthContext = createContext(null);

/** Holds the logged-in user and organization (from GET /api/me) and the login/register/logout actions. */
export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null); // { user: {id,email,role}, organization: {id,name} }
  const [loading, setLoading] = useState(() => tokenStore.get() !== null);

  const logout = useCallback(() => {
    tokenStore.clear();
    setAccount(null);
  }, []);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      setAccount(await authApi.me());
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (tokenStore.get()) loadAccount();
  }, [loadAccount, logout]);

  const startSession = useCallback(
    async ({ accessToken, expiresIn }) => {
      tokenStore.set(accessToken, expiresIn);
      await loadAccount();
    },
    [loadAccount],
  );

  const login = useCallback(
    async (email, password) => startSession(await authApi.login(email, password)),
    [startSession],
  );

  const register = useCallback(
    async (organizationName, email, password) =>
      startSession(await authApi.register(organizationName, email, password)),
    [startSession],
  );

  const value = useMemo(
    () => ({ account, loading, isAuthenticated: account !== null, login, register, logout }),
    [account, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
