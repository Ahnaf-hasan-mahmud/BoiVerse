"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MobileNav from "./MobileNav";
import { useAuth } from "@/lib/authStore";

/**
 * App chrome for everything under /app.
 * - Enforces authentication: redirects to /login if not signed in.
 * - Shows a full-screen loading state while the initial token validation runs.
 * - Desktop: persistent sidebar + topbar strip.
 * - Tablet/Mobile: topbar with hamburger that opens a drawer.
 *
 * Pages render inside the right-hand pane via {children}.
 */
export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    let cleanup = () => {};
    if (isAuthenticated) {
      import("@/lib/socket").then(({ initSocket, disconnectSocket }) => {
        const token = localStorage.getItem("boiverse.token");
        if (token) {
          initSocket(token);
          cleanup = () => disconnectSocket();
        }
      });
    }
    return cleanup;
  }, [isAuthenticated]);

  // While validating the JWT, show a full-screen spinner.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[color:var(--color-background)]">
        <div className="flex flex-col items-center gap-4">
          <svg
            className="animate-spin h-10 w-10 text-[color:var(--color-primary)]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-label="Loading"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
          <p className="t-small text-[color:var(--color-text-secondary)]">
            Loading your shelf…
          </p>
        </div>
      </div>
    );
  }

  // If not authenticated, render nothing while the redirect is in flight.
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[color:var(--color-background)] text-[color:var(--color-text-primary)]">
      <Sidebar />
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="lg:pl-64">
        <Topbar onOpenMenu={() => setMobileOpen(true)} />
        <main className="px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}