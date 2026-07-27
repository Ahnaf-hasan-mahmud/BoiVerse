"use client";

/**
 * authStore.tsx — Real authentication store.
 *
 * Responsibilities:
 * - Login / Register / Logout
 * - Load profile from backend on startup (if JWT exists)
 * - Expose isLoading so pages can show a spinner while validating
 * - Persist JWT to localStorage via api.ts helpers
 * - Clear token automatically on 401
 *
 * What does NOT live here:
 * - Library / Books  (handled by Milestone 4)
 * - Exchange / Posts / etc.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { apiFetch, saveToken, clearToken } from "@/lib/api";

// ─── Types ─────────────────────────────────────────────────────────────────

/** The shape of the authenticated user stored in React context. */
export type AuthUser = {
  user_id: number;
  full_name: string;
  username: string;
  email: string;
  profile_picture: string | null;
  location: string | null;
  bio: string | null;
  points: number;
  role: string;
  status: string;
  created_at: string;
};

/** Shape returned by the login/register API response (data.user). */
export type ApiLoginUser = {
  user_id: number;
  full_name: string;
  username: string;
  email: string;
  profile_picture: string | null;
  role: string;
};

type AuthState = {
  /** True once profile has been fetched or the absence of a token is confirmed. */
  isLoading: boolean;
  /** True when a valid JWT and user profile are in state. */
  isAuthenticated: boolean;
  /** The logged-in user. Null when unauthenticated. */
  user: AuthUser | null;
  /**
   * Transient value passed from /signup → /onboarding.
   * Stores the email and password typed in the signup form so the
   * onboarding page can submit the full registration request.
   */
  pendingEmail: string;
  pendingPassword: string;
};

type AuthApi = AuthState & {
  /** Called by the signup page to hand off credentials to onboarding. */
  setPendingAuth: (email: string, password: string) => void;
  /**
   * Called after a successful login or register API call.
   * Saves the token and hydrates the user from the API user object.
   */
  signIn: (token: string, apiUser: ApiLoginUser) => void;
  /**
   * Re-fetches the full user profile from GET /api/users/profile.
   * Call this after profile edits to refresh the context.
   */
  refreshProfile: () => Promise<void>;
  /** Clears all state and removes the JWT. */
  signOut: () => void;
};

// ─── Context ────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthApi | null>(null);

// ─── Provider ───────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    user: null,
    pendingEmail: "",
    pendingPassword: "",
  });

  /**
   * On mount: if a JWT exists in localStorage, validate it by calling
   * GET /api/users/profile. On success → hydrate the user. On failure → clear token.
   */
  const bootstrapAuth = useCallback(async () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("boiverse.token")
        : null;

    if (!token) {
      setState((s) => ({ ...s, isLoading: false }));
      return;
    }

    const { ok, body } = await apiFetch<{ user: AuthUser }>("/api/users/profile");

    if (ok && body.data && body.data.user) {
      setState((s) => ({
        ...s,
        isLoading: false,
        isAuthenticated: true,
        user: body.data!.user,
      }));
    } else {
      // Token was invalid or expired — apiFetch already cleared it.
      setState((s) => ({
        ...s,
        isLoading: false,
        isAuthenticated: false,
        user: null,
      }));
    }
  }, []);

  useEffect(() => {
    bootstrapAuth();
  }, [bootstrapAuth]);

  const setPendingAuth = useCallback((email: string, password: string) => {
    setState((s) => ({ ...s, pendingEmail: email, pendingPassword: password }));
  }, []);

  const signIn = useCallback((token: string, apiUser: ApiLoginUser) => {
    saveToken(token);
    // Map the login response (ApiLoginUser) onto AuthUser shape.
    // Fields not returned by login (bio, location, etc.) start as null;
    // refreshProfile() will populate them.
    setState((s) => ({
      ...s,
      isAuthenticated: true,
      user: {
        user_id: apiUser.user_id,
        full_name: apiUser.full_name,
        username: apiUser.username,
        email: apiUser.email,
        profile_picture: apiUser.profile_picture ?? null,
        role: apiUser.role ?? "user",
        location: null,
        bio: null,
        points: 0,
        status: "ACTIVE",
        created_at: new Date().toISOString(),
      },
    }));
  }, []);

  const refreshProfile = useCallback(async () => {
    const { ok, body } = await apiFetch<{ user: AuthUser }>("/api/users/profile");
    if (ok && body.data && body.data.user) {
      setState((s) => ({ ...s, user: body.data!.user }));
    }
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    setState({
      isLoading: false,
      isAuthenticated: false,
      user: null,
      pendingEmail: "",
      pendingPassword: "",
    });
  }, []);

  const value = useMemo<AuthApi>(
    () => ({
      ...state,
      setPendingAuth,
      signIn,
      refreshProfile,
      signOut,
    }),
    [state, setPendingAuth, signIn, refreshProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hooks ──────────────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}