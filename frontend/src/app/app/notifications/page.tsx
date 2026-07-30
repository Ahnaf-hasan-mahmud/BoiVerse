"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ApiNotification } from "@/lib/notifications";
import Link from "next/link";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    const { ok, body } = await apiFetch<any>("/api/notifications");
    
    if (ok && body.data) {
      // API returns { notifications: [], pagination: {} }
      const notifs = body.data.notifications || [];
      setNotifications(notifs);
    } else {
      setError("Failed to load notifications.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllAsRead = async () => {
    const { ok } = await apiFetch("/api/notifications/read-all", { method: "PATCH" });
    if (ok) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };

  const markAsRead = async (id: number) => {
    const { ok } = await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    if (ok) {
      setNotifications(prev => prev.map(n => 
        n.notification_id === id ? { ...n, is_read: true } : n
      ));
    }
  };

  const deleteNotification = async (id: number) => {
    const { ok } = await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
    if (ok) {
      setNotifications(prev => prev.filter(n => n.notification_id !== id));
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
            Notifications
          </h1>
          <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
            Stay updated on your exchanges and community activity.
          </p>
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead}
            className="btn btn-secondary !py-2 shrink-0"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="paper-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <svg className="animate-spin h-8 w-8 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            <p className="t-body">{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/40 mb-4" aria-hidden>
              <path d="M40 20c-11 0-20 9-20 20v10l-6 10h52l-6-10V40c0-11-9-20-20-20zM32 64h16a8 8 0 01-16 0z" />
            </svg>
            <h3 className="t-card text-[color:var(--color-primary)]">You're all caught up!</h3>
            <p className="t-body mt-2 text-[color:var(--color-text-secondary)] max-w-sm">
              You don't have any notifications right now.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[color:var(--color-card)]/60">
            {notifications.map((notif) => {
              // Determine icon and link based on type
              let icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>;
              let href = "#";
              
              if (notif.type === "exchange_request" || notif.type === "EXCHANGE_REQUEST") {
                icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3l4 4-4 4M3 17l4 4 4-4M7 7h14M3 17h14" /></svg>;
                href = "/app/exchange";
              } else if (notif.type === "EXCHANGE_ACCEPTED") {
                icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
                href = "/app/exchange";
              } else if (notif.type === "EXCHANGE_COMPLETED") {
                icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>;
                href = "/app/exchange";
              } else if (notif.type === "POST_LIKED") {
                icon = (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M 12 5 C 8 2, 3 3, 2 5 V 17 C 3 15, 8 14, 12 17 C 16 14, 21 15, 22 17 V 5 C 21 3, 16 2, 12 5 Z" />
                    <line x1="12" y1="5" x2="12" y2="17" />
                    <path d="M 2 20 C 3 18, 8 17, 12 20 C 16 17, 21 18, 22 20" />
                  </svg>
                );
                href = `/app/posts/${notif.reference_id}`;
              } else if (notif.type === "POST_COMMENT") {
                icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
                href = `/app/posts/${notif.reference_id}`;
              } else if (notif.type === "message") {
                icon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
                href = "/app/messages";
              }

              return (
                <li 
                  key={notif.notification_id}
                  className={`flex items-start gap-4 p-5 sm:p-6 transition-colors hover:bg-[color:var(--color-secondary)]/50 ${!notif.is_read ? 'bg-[color:var(--color-secondary)]' : ''}`}
                  onClick={() => !notif.is_read && markAsRead(notif.notification_id)}
                >
                  <div className={`mt-1 shrink-0 flex items-center justify-center h-10 w-10 rounded-full ${!notif.is_read ? 'bg-[color:var(--color-accent)] text-white shadow-sm' : 'bg-[color:var(--color-card)] text-[color:var(--color-text-secondary)]'}`}>
                    {icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4">
                      <Link href={href} className="group flex-1">
                        <p className={`t-body leading-snug ${!notif.is_read ? 'font-semibold text-[color:var(--color-primary)]' : 'text-[color:var(--color-primary)]'}`}>
                          {notif.title}
                        </p>
                        <p className={`t-small mt-1.5 ${!notif.is_read ? 'text-[color:var(--color-primary)]/90' : 'text-[color:var(--color-text-secondary)]'}`}>
                          {notif.message}
                        </p>
                      </Link>
                      
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.notification_id);
                        }}
                        className="p-2 -mr-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                        title="Delete notification"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                    
                    <p className="text-xs text-[color:var(--color-text-secondary)] mt-2 font-medium">
                      {new Date(notif.created_at).toLocaleString(undefined, { 
                        month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}