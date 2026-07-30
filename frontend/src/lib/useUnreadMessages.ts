"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

export function useUnreadMessages() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      const { ok, body } = await apiFetch<any>('/api/messages/unread-count');
      if (ok && body.data) {
        setUnreadCount(body.data.unread_count || 0);
      }
    };
    fetchCount();
    const timer = setInterval(fetchCount, 30000);
    return () => clearInterval(timer);
  }, []);

  return unreadCount;
}
