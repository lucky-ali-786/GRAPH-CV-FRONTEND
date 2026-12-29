import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  authApi,
  setAccessToken,
  clearAllAuthStorage,
  setUnauthorizedHandler,
  resetAuthExpiryGuard,
} from '../services/api';
import { closeAllJobStreams } from '../hooks/useJobStream';
import { extractAuthPayload } from '../lib/formatters';
import { useToast } from '../components/ui/ToastProvider';

const USER_STORAGE_KEY = 'graphcv_user';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { toast } = useToast();
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const persistUser = useCallback((nextUser) => {
    userRef.current = nextUser || null;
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

  const clearAuthState = useCallback(() => {
    closeAllJobStreams();
    clearAllAuthStorage();
    userRef.current = null;
    setUserState(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(({ silent } = {}) => {
      const hadActiveUser = Boolean(userRef.current);
      clearAuthState();
      if (!silent) {
        toast({
          title: 'Session expired. Please sign in again.',
          tone: 'warning',
        });
      }
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        const onAuthRoute = path === '/login' || path === '/register' || path === '/signup';
        if (!onAuthRoute && (hadActiveUser || !silent)) {
          window.dispatchEvent(new CustomEvent('graphcv:auth-expired'));
        }
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuthState, toast]);

  const refreshUser = useCallback(async () => {
    try {
      const payload = await authApi.getCurrentUser();
      const { user: fetchedUser } = extractAuthPayload(payload);
      if (fetchedUser) {
        persistUser(fetchedUser);
        return fetchedUser;
      }
      clearAuthState();
      return null;
    } catch {
      clearAuthState();
      return null;
    }
  }, [persistUser, clearAuthState]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const stored = localStorage.getItem(USER_STORAGE_KEY);
        if (stored && active) {
          const parsed = JSON.parse(stored);
          userRef.current = parsed;
          setUserState(parsed);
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
        resetAuthExpiryGuard();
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

  const register = useCallback(
    async ({ name, email, password }) => {
      try {
        resetAuthExpiryGuard();
        const payload = await authApi.register({ name, email, password });
        const { user: createdUser, token } = extractAuthPayload(payload);
        if (token) setAccessToken(token);
        if (createdUser) {
          persistUser(createdUser);
          return { success: true, user: createdUser, signedIn: true };
        }
        return { success: true, signedIn: false };
      } catch (err) {
        return { success: false, message: err.message || 'Registration failed.' };
      }
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      void 0;
    } finally {
      clearAuthState();
      resetAuthExpiryGuard();
    }
  }, [clearAuthState]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        clearAuthState,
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