"use client";

/**
 * AuthContext — Provides authentication state and actions to the component tree.
 *
 * Flow: AuthenticationFlow
 * Entrypoint: AuthProvider component, useAuth hook
 *
 * Contract:
 * - Input: children React nodes
 * - Output via context: { user, isAuthenticated, isLoading, loginAction, registerAction, logoutAction, error }
 * - Side effects: Reads/writes localStorage token, calls backend auth endpoints
 *
 * Invariants:
 * - isAuthenticated is true only when user is non-null and token exists
 * - On mount, attempts to validate existing token by calling getCurrentUser
 * - Error state is cleared on each new action
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  login as apiLogin,
  register as apiRegister,
  getCurrentUser,
  logout as apiLogout,
  getToken,
  clearToken,
} from "@/lib/api-client";
import type { User, LoginRequest, RegisterRequest, ApiError } from "@/types";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginAction: (credentials: LoginRequest) => Promise<boolean>;
  registerAction: (data: RegisterRequest) => Promise<boolean>;
  logoutAction: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// PUBLIC_INTERFACE
/**
 * AuthProvider wraps the app to provide authentication state.
 * On mount, checks for existing token and validates it.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = user !== null;

  // On mount: check for existing token
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    getCurrentUser()
      .then((u) => {
        setUser(u);
      })
      .catch(() => {
        // Token invalid or expired
        clearToken();
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const loginAction = useCallback(
    async (credentials: LoginRequest): Promise<boolean> => {
      setError(null);
      try {
        await apiLogin(credentials);
        const u = await getCurrentUser();
        setUser(u);
        return true;
      } catch (err: unknown) {
        const apiErr = err as ApiError;
        setError(apiErr?.detail || "Login failed");
        return false;
      }
    },
    []
  );

  const registerAction = useCallback(
    async (data: RegisterRequest): Promise<boolean> => {
      setError(null);
      try {
        await apiRegister(data);
        // Auto-login after registration
        await apiLogin({ username: data.username, password: data.password });
        const u = await getCurrentUser();
        setUser(u);
        return true;
      } catch (err: unknown) {
        const apiErr = err as ApiError;
        setError(apiErr?.detail || "Registration failed");
        return false;
      }
    },
    []
  );

  const logoutAction = useCallback(() => {
    setUser(null);
    apiLogout();
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
        loginAction,
        registerAction,
        logoutAction,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// PUBLIC_INTERFACE
/**
 * Hook to access authentication context.
 * Must be used within an AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
