import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, setAccessToken } from '../services/api';
import { extractAuthPayload } from '../lib/formatters';

const USER_STORAGE_KEY = 'graphcv_user';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistUser = useCallback((nextUser) => {
    setUserState(nextUser || null);
    try {
      if (nextUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      return;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const payload = await authApi.getCurrentUser();
      const { user: fetchedUser } = extractAuthPayload(payload);
      if (fetchedUser) {
        persistUser(fetchedUser);
        return fetchedUser;
      }
      persistUser(null);
      setAccessToken(null);
      return null;
    } catch {
      persistUser(null);
      setAccessToken(null);
      return null;
    }
  }, [persistUser]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const stored = localStorage.getItem(USER_STORAGE_KEY);
        if (stored && active) {
          setUserState(JSON.parse(stored));
        }
      } catch {
        setUserState(null);
      }
      await refreshUser();
      if (active) setLoading(false);
    };
    init();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = useCallback(
    async ({ email, password }) => {
      try {
        const payload = await authApi.login({ email, password });
        const { user: loggedInUser, token } = extractAuthPayload(payload);
        if (token) setAccessToken(token);
        if (loggedInUser) {
          persistUser(loggedInUser);
          return { success: true, user: loggedInUser };
        }
        const synced = await refreshUser();
        return synced
          ? { success: true, user: synced }
          : { success: false, message: 'Unable to load user profile after sign in.' };
      } catch (err) {
        return { success: false, message: err.message || 'Sign in failed.' };
      }
    },
    [persistUser, refreshUser]
  );

  const register = useCallback(async ({ name, username, email, password }) => {
    try {
      await authApi.register({ name, username, email, password });
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed.' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      return;
    } finally {
      setAccessToken(null);
      persistUser(null);
    }
  }, [persistUser]);

  const updateCredits = useCallback((remainingCredits) => {
    if (remainingCredits == null || !Number.isFinite(Number(remainingCredits))) return;
    setUserState((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, credits: Number(remainingCredits) };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        return updated;
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateCredits,
        setUser: persistUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}