"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Book } from "@/lib/books";
import { CHATTOGRAM_THANAS } from "@/lib/thanas";

export type Thana = (typeof CHATTOGRAM_THANAS)[number];

export type AuthUser = {
  avatar: string;
  fullName: string;
  username: string;
  email: string;
  bio: string;
  thana: Thana;
  joinedAt: string;
  points: number;
  library: Book[];
};

/** Shape returned by POST /api/auth/login */
export type ApiUser = {
  user_id: number;
  full_name: string;
  username: string;
  email: string;
  profile_picture: string | null;
  role: string;
};

type AuthState = {
  /** True once the user has finished onboarding and signed in. */
  signedIn: boolean;
  /** Persisted across the funnel — set on /signup, consumed by /onboarding. */
  pendingEmail: string;
  /** JWT token from the backend. */
  token: string;
  /** The "logged-in" user. Always present after sign-in. */
  user: AuthUser;
};

type AuthApi = AuthState & {
  setPendingEmail: (email: string) => void;
  /** Persist JWT + user from the login/register API response. */
  signIn: (token: string, apiUser: ApiUser) => void;
  completeOnboarding: (patch: Partial<AuthUser>) => void;
  updateProfile: (patch: Partial<AuthUser>) => void;
  addBook: (book: Omit<Book, "id">) => void;
  removeBook: (id: string) => void;
  toggleAvailable: (id: string) => void;
  signOut: () => void;
};

const SEED: AuthUser = {
  avatar: "",
  fullName: "Anwara Tahsin",
  username: "anwara_reads",
  email: "anwara@boiverse.app",
  bio: "Slow reader, fast annotator. I collect literary fiction and the occasional battered thriller. Always trading books in Chattogram.",
  thana: "Panchlaish",
  joinedAt: "2025-11-14",
  points: 0,
  library: [
    {
      id: "bk_01",
      cover:
        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=480&q=80",
      title: "The Night Circus",
      author: "Erin Morgenstern",
      genre: "Fantasy",
      condition: "Like new",
      available: true,
      description:
        "A travelling circus becomes the venue for a magical competition between two young illusionists.",
    },
    {
      id: "bk_02",
      cover:
        "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=480&q=80",
      title: "Pachinko",
      author: "Min Jin Lee",
      genre: "Historical Fiction",
      condition: "Good",
      available: true,
      description:
        "Four generations of a Korean family struggle, sacrifice, and endure across twentieth-century Japan.",
    },
    {
      id: "bk_03",
      cover:
        "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=480&q=80",
      title: "Educated",
      author: "Tara Westover",
      genre: "Memoir",
      condition: "Very good",
      available: false,
      description:
        "A woman raised by survivalists in the Idaho mountains describes her journey to Cambridge and beyond.",
    },
  ],
};

const AuthContext = createContext<AuthApi | null>(null);

const STORAGE_KEY = "boiverse.auth.v1";
const JWT_STORAGE_KEY = "boiverse.token";

/**
 * Local-only auth + user store.
 *
 * Frontend-only until MySQL lands. The shape mirrors what a real
 * /api/me response will look like, so swapping in a fetch later is
 * a one-file change.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    signedIn: false,
    pendingEmail: "",
    token: "",
    user: SEED,
  });

  // Hydrate from localStorage on mount (client only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const token = localStorage.getItem(JWT_STORAGE_KEY) ?? "";
      if (!raw) return;
      const parsed = JSON.parse(raw) as AuthState;
      if (parsed && typeof parsed === "object" && parsed.user) {
        setState({
          signedIn: !!parsed.signedIn,
          pendingEmail: parsed.pendingEmail ?? "",
          token,
          user: { ...SEED, ...parsed.user },
        });
      }
    } catch {
      /* ignore corrupted storage */
    }
  }, []);

  // Persist on change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.token) {
        localStorage.setItem(JWT_STORAGE_KEY, state.token);
      } else {
        localStorage.removeItem(JWT_STORAGE_KEY);
      }
    } catch {
      /* quota / privacy mode — non-fatal */
    }
  }, [state]);

  const setPendingEmail = useCallback(
    (email: string) =>
      setState((s) => ({ ...s, pendingEmail: email })),
    []
  );

  const signIn = useCallback(
    (token: string, apiUser: ApiUser) =>
      setState((s) => ({
        ...s,
        signedIn: true,
        token,
        user: {
          ...s.user,
          fullName: apiUser.full_name,
          username: apiUser.username,
          email: apiUser.email,
          avatar: apiUser.profile_picture ?? "",
        },
      })),
    []
  );

  const completeOnboarding = useCallback(
    (patch: Partial<AuthUser>) =>
      setState((s) => ({
        ...s,
        signedIn: true,
        pendingEmail: "",
        user: {
          ...s.user,
          ...patch,
          email: patch.email || s.pendingEmail || s.user.email,
          joinedAt: s.user.joinedAt || new Date().toISOString().slice(0, 10),
          points: s.user.points ?? 0,
        },
      })),
    []
  );

  const updateProfile = useCallback(
    (patch: Partial<AuthUser>) =>
      setState((s) => ({ ...s, user: { ...s.user, ...patch } })),
    []
  );

  const addBook = useCallback(
    (book: Omit<Book, "id">) =>
      setState((s) => ({
        ...s,
        user: {
          ...s.user,
          library: [
            { ...book, id: `bk_${Math.random().toString(36).slice(2, 8)}` },
            ...s.user.library,
          ],
        },
      })),
    []
  );

  const removeBook = useCallback(
    (id: string) =>
      setState((s) => ({
        ...s,
        user: { ...s.user, library: s.user.library.filter((b) => b.id !== id) },
      })),
    []
  );

  const toggleAvailable = useCallback(
    (id: string) =>
      setState((s) => ({
        ...s,
        user: {
          ...s.user,
          library: s.user.library.map((b) =>
            b.id === id ? { ...b, available: !b.available } : b
          ),
        },
      })),
    []
  );

  const signOut = useCallback(
    () => setState((s) => ({ ...s, signedIn: false, token: "" })),
    []
  );

  const value = useMemo<AuthApi>(
    () => ({
      ...state,
      setPendingEmail,
      signIn,
      completeOnboarding,
      updateProfile,
      addBook,
      removeBook,
      toggleAvailable,
      signOut,
    }),
    [
      state,
      setPendingEmail,
      signIn,
      completeOnboarding,
      updateProfile,
      addBook,
      removeBook,
      toggleAvailable,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Convenience selector hook for profile pages. */
export function useCurrentUser() {
  const { user, updateProfile, addBook, removeBook, toggleAvailable } = useAuth();
  return { user, updateProfile, addBook, removeBook, toggleAvailable };
}