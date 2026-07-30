"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./navItems";
import { apiFetch } from "@/lib/api";
import type { ApiNotification } from "@/lib/notifications";

/**
 * Top bar shown on tablet/mobile (and as a header strip on desktop too).
 * - Hamburger opens the mobile nav drawer.
 * - Quick search field is decorative for now.
 * - Avatar links to the profile.
 * - Dynamic notifications dropdown popup.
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
  
  // Dropdown state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCount = async () => {
      const { ok, body } = await apiFetch('/api/notifications/unread-count');
      if (ok && body.data) {
        setUnreadCount((body.data as any).unread_count);
      }
    };
    fetchCount();

    let socketInterval = setInterval(() => {
      import("@/lib/socket").then(({ getSocket }) => {
        const socket = getSocket();
        if (socket && !socket.hasListeners("new_notification")) {
          socket.on("new_notification", (notif: ApiNotification) => {
            setUnreadCount(prev => prev + 1);
            setNotifications(prev => [notif, ...prev].slice(0, 5));
          });
          clearInterval(socketInterval);
        }
      });
    }, 1000);

    return () => {
      clearInterval(socketInterval);
      import("@/lib/socket").then(({ getSocket }) => {
        const socket = getSocket();
        if (socket) socket.off("new_notification");
      });
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBellClick = async () => {
    setIsDropdownOpen(!isDropdownOpen);
    if (!isDropdownOpen) {
      setLoading(true);
      // Fetch latest notifications to populate the popup
      const { ok, body } = await apiFetch<any>("/api/notifications?limit=5");
      if (ok && body.data) {
        setNotifications(body.data.notifications || []);
      }
      setLoading(false);
    }
  };

  const markAsRead = async (id: number) => {
    const { ok } = await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    if (ok) {
      setNotifications(prev => prev.map(n => 
        n.notification_id === id ? { ...n, is_read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const renderIcon = (type: string) => {
    if (type === "exchange_request" || type === "EXCHANGE_REQUEST") {
      return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3l4 4-4 4M3 17l4 4 4-4M7 7h14M3 17h14" /></svg>;
    } else if (type === "EXCHANGE_ACCEPTED") {
      return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
    } else if (type === "EXCHANGE_COMPLETED") {
      return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>;
    } else if (type === "POST_LIKED") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 12 5 C 8 2, 3 3, 2 5 V 17 C 3 15, 8 14, 12 17 C 16 14, 21 15, 22 17 V 5 C 21 3, 16 2, 12 5 Z" />
          <line x1="12" y1="5" x2="12" y2="17" />
          <path d="M 2 20 C 3 18, 8 17, 12 20 C 16 17, 21 18, 22 20" />
        </svg>
      );
    } else if (type === "POST_COMMENT") {
      return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    } else if (type === "message") {
      return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    }
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>;
  };

  const getHref = (type: string, id: number) => {
    if (type?.includes("EXCHANGE")) return "/app/exchange";
    if (type?.includes("POST")) return `/app/posts/${id}`;
    if (type === "message") return "/app/messages";
    return "#";
  };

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



        <div className="ml-auto flex items-center gap-2">
          {/* Notifications bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleBellClick}
              aria-label="Notifications"
              aria-expanded={isDropdownOpen}
              className={`relative p-2 rounded-lg transition-colors ${
                isDropdownOpen ? 'bg-[color:var(--color-secondary)] text-[color:var(--color-primary)]' : 'text-[color:var(--color-primary)] hover:bg-[color:var(--color-secondary)]'
              }`}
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
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-background)] shadow-lg overflow-hidden flex flex-col z-50">
                <div className="p-4 border-b border-[color:var(--color-card)] flex justify-between items-center">
                  <h3 className="font-semibold text-[color:var(--color-primary)]">Notifications</h3>
                  <Link href="/app/notifications" onClick={() => setIsDropdownOpen(false)} className="t-small text-[color:var(--color-accent)] hover:underline">
                    View all
                  </Link>
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {loading ? (
                    <div className="p-6 text-center text-[color:var(--color-text-secondary)] text-sm">
                      Loading...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-6 text-center text-[color:var(--color-text-secondary)] text-sm">
                      No recent notifications.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[color:var(--color-card)]/60">
                      {notifications.map((notif) => (
                        <li 
                          key={notif.notification_id}
                          onClick={() => {
                            if (!notif.is_read) markAsRead(notif.notification_id);
                          }}
                          className={`flex items-start gap-3 p-3 transition-colors hover:bg-[color:var(--color-secondary)]/50 cursor-pointer ${!notif.is_read ? 'bg-[color:var(--color-secondary)]' : ''}`}
                        >
                          <div className={`mt-1 shrink-0 flex items-center justify-center h-8 w-8 rounded-full ${!notif.is_read ? 'bg-[color:var(--color-accent)] text-white shadow-sm' : 'bg-[color:var(--color-card)] text-[color:var(--color-text-secondary)]'}`}>
                            {renderIcon(notif.type)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <Link href={getHref(notif.type, notif.reference_id)} onClick={() => setIsDropdownOpen(false)} className="block">
                              <p className={`text-sm leading-snug ${!notif.is_read ? 'font-semibold text-[color:var(--color-primary)]' : 'text-[color:var(--color-primary)]'}`}>
                                {notif.title}
                              </p>
                              <p className={`text-xs mt-1 truncate ${!notif.is_read ? 'text-[color:var(--color-primary)]/90' : 'text-[color:var(--color-text-secondary)]'}`}>
                                {notif.message}
                              </p>
                            </Link>
                            <p className="text-[10px] text-[color:var(--color-text-secondary)] mt-1 font-medium">
                              {new Date(notif.created_at).toLocaleString(undefined, { 
                                month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>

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