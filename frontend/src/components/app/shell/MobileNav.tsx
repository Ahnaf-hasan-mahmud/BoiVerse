"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/landing/Logo";
import { NAV_ITEMS } from "./navItems";
import { useUnreadMessages } from "@/lib/useUnreadMessages";

/**
 * Full-screen mobile navigation drawer.
 * Locks body scroll while open and closes on Escape.
 */
export default function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const unreadCount = useUnreadMessages();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 bg-[color:var(--color-primary)]/40 backdrop-blur-sm"
      />

      {/* Drawer */}
      <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-[color:var(--color-background)] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <Logo size={48} color="var(--color-primary)" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[color:var(--color-primary)] hover:bg-[color:var(--color-secondary)] transition-colors"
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
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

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
                    onClick={onClose}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 t-nav transition-colors ${
                      isActive
                        ? "bg-[color:var(--color-card)] text-[color:var(--color-primary)]"
                        : "text-[color:var(--color-text-secondary)] hover:bg-[color:var(--color-secondary)] hover:text-[color:var(--color-primary)]"
                    }`}
                  >
                    <div className="relative shrink-0">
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
                        {item.icon}
                      </svg>
                      {item.href === "/app/messages" && unreadCount > 0 && (
                        <span
                          aria-hidden
                          className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[color:var(--color-accent)] text-[9px] font-bold text-white border-2 border-[color:var(--color-background)]"
                        >
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </div>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}