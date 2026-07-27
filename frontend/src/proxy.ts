/**
 * middleware.ts — Next.js Edge Middleware for route protection.
 *
 * Runs on every request BEFORE the page renders.
 * - Redirects unauthenticated users away from /app/* to /login.
 * - Redirects authenticated users away from /login, /signup, /onboarding to /app/profile.
 *
 * NOTE: Edge middleware cannot call the backend. It can only read cookies/headers.
 * We store the JWT in localStorage (client-only), so middleware uses a lightweight
 * httpOnly cookie as the auth signal. The cookie is set by the client after login.
 *
 * Since localStorage is not accessible in middleware, the approach is:
 * 1. The client sets a non-httpOnly cookie named "boiverse_auth" after login.
 * 2. Middleware reads that cookie to decide routing.
 * 3. The actual token verification still happens client-side in authStore.tsx.
 *
 * This prevents the /app flash for unauthenticated users on SSR.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIX = "/app";
const AUTH_ROUTES = ["/login", "/signup", "/onboarding"];
const COOKIE_NAME = "boiverse_auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuthCookie = request.cookies.has(COOKIE_NAME);

  // ── Protect /app/* routes ────────────────────────────────────────────────
  if (pathname.startsWith(PROTECTED_PREFIX)) {
    if (!hasAuthCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ── Prevent logged-in users from seeing auth pages ───────────────────────
  if (AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"))) {
    if (hasAuthCookie) {
      return NextResponse.redirect(new URL("/app/profile", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run middleware on all /app/* and auth routes. Skip static files and API.
  matcher: ["/app/:path*", "/login", "/signup", "/onboarding"],
};
