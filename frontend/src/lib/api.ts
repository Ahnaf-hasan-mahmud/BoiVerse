/**
 * api.ts — Centralized API request utility.
 *
 * - Reads the JWT token from localStorage automatically.
 * - Keeps a lightweight cookie "boiverse_auth" in sync for Next.js middleware.
 * - Attaches Authorization: Bearer <token> on every authenticated request.
 * - Provides a consistent { data, error, status } response shape.
 * - Handles 401 by clearing the stale token from storage.
 * - Never uses axios. Pure fetch only.
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const JWT_KEY = "boiverse.token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(JWT_KEY);
}

export function saveToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(JWT_KEY, token);
  // Set a lightweight cookie so Next.js middleware can detect auth state.
  // expires in 7 days to match the JWT expiry.
  document.cookie = `boiverse_auth=1; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(JWT_KEY);
  // Remove the middleware auth cookie.
  document.cookie = "boiverse_auth=; path=/; max-age=0; SameSite=Lax";
}

export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  data: T | null;
  error?: unknown;
};

/**
 * Core fetch wrapper.
 *
 * Usage:
 *   const { ok, body } = await apiFetch<MyType>("/api/auth/login", { method: "POST", json: { email, password } });
 */
export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit & { json?: unknown } = {}
): Promise<{ ok: boolean; status: number; body: ApiResponse<T> }> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // If `json` shorthand is provided, serialise it and set Content-Type.
  let body = options.body;
  if (options.json !== undefined) {
    body = JSON.stringify(options.json);
    headers.set("Content-Type", "application/json");
  }

  const { json: _json, ...restOptions } = options;
  void _json; // consumed above

  const response = await fetch(`${API_BASE}${endpoint}`, {
    cache: "no-store",
    ...restOptions,
    headers,
    body,
  });

  // On 401, always clear the stored token — it is invalid or expired.
  if (response.status === 401) {
    clearToken();
  }

  let parsed: ApiResponse<T>;
  try {
    parsed = await response.json();
  } catch {
    parsed = {
      success: false,
      message: "Invalid server response.",
      data: null,
    };
  }

  return { ok: response.ok, status: response.status, body: parsed };
}
