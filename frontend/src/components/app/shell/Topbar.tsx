"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./navItems";
import { apiFetch } from "@/lib/api";

/**
 * Top bar shown on tablet/mobile (and as a header strip on desktop too).
 * - Hamburger opens the mobile nav drawer.
 * - Quick search field is decorative for now.
 * - Avatar links to the profile.
 */
export default function Topbar({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  const pathname = usePathname();
  const current =
    NAV_ITEMS.find((item) =>
      item.href === "/app" ? pathname === "/app" : pathname?.startsWith(item.href)
    ) ?? { label: "Home", href: "/app", icon: null }; // fallback since we removed Notifications

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      const { ok, body } = await apiFetch('/api/notifications/unread-count');
      if (ok && body.data) {
        setUnreadCount((body.data as any).unread_count);
      }
    };
    fetchCount();
    const timer = setInterval(fetchCount, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--color-card)] bg-[color:var(--color-background)] supports-[backdrop-filter]:bg-[color:var(--color-background)]/95 supports-[backdrop-filter]:backdrop-blur-md">
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-10 h-16">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="lg:hidden -ml-1 p-2 rounded-lg text-[color:var(--color-primary)] hover:bg-[color:var(--color-secondary)] transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        {/* Current section (mobile) */}
        <span className="lg:hidden t-nav text-[color:var(--color-primary)]">
          {current.label}
        </span>

        {/* Search (tablet+) */}
        <div className="hidden md:flex flex-1 max-w-xl">
          <label className="relative w-full">
            <span className="sr-only">Search</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-text-secondary)]"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search books, readers, posts…"
              className="w-full rounded-full border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] pl-10 pr-4 py-2 t-small text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 focus:border-transparent"
            />
          </label>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Notifications bell */}
          <Link
            href="/app/notifications"
            aria-label="Notifications"
            className="relative p-2 rounded-lg text-[color:var(--color-primary)] hover:bg-[color:var(--color-secondary)] transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" />
              <path d="M10 19a2 2 0 0 0 4 0" />
            </svg>
            {unreadCount > 0 && (
              <span
                aria-hidden
                className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[color:var(--color-accent)] text-[9px] font-bold text-white border-2 border-[color:var(--color-background)]"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          {/* Avatar */}
          <Link
            href="/app/profile"
            aria-label="Open profile"
            className="block h-10 w-10 overflow-hidden rounded-full border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] hover:ring-2 hover:ring-[color:var(--color-accent)]/40 transition"
          >
            <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
              <rect width="40" height="40" fill="var(--color-secondary)" />
              <circle cx="20" cy="15" r="6" fill="var(--color-primary)" />
              <path
                d="M6 34c2-6 8-9 14-9s12 3 14 9"
                fill="var(--color-primary)"
              />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}