"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/landing/Logo";
import { NAV_ITEMS } from "./navItems";

/**
 * Sticky left sidebar used inside the /app shell.
 * Highlights the active route via `aria-current` and a
 * gold left-edge accent that matches the brand palette.
 */
export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[color:var(--color-card)] bg-[color:var(--color-background)] fixed inset-y-0 left-0 z-40"
      aria-label="Primary navigation"
    >
      {/* Logo */}
      <div className="px-6 pt-7 pb-6">
        <Logo size={36} color="var(--color-primary)" />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/app"
                ? pathname === "/app"
                : pathname?.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 t-nav transition-colors duration-200 ${
                    isActive
                      ? "bg-[color:var(--color-card)] text-[color:var(--color-primary)]"
                      : "text-[color:var(--color-text-secondary)] hover:bg-[color:var(--color-secondary)] hover:text-[color:var(--color-primary)]"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-[color:var(--color-accent)]"
                    />
                  )}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="shrink-0"
                  >
                    {item.icon}
                  </svg>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer card */}
      <div className="px-4 pb-6">
        <div className="paper-card p-4">
          <p className="font-display text-lg font-semibold leading-snug text-[color:var(--color-primary)]">
            Build your shelf.
          </p>
          <p className="t-small mt-1 text-[color:var(--color-text-secondary)]">
            Add the books you own to your personal library.
          </p>
          <Link
            href="/app/library"
            className="btn btn-primary mt-3 w-full !py-2 !px-4 !text-sm"
          >
            Open library
          </Link>
        </div>
      </div>
    </aside>
  );
}