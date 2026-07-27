"use client";

import type { ApiMessage } from "@/lib/messages";
import { useAuth } from "@/lib/authStore";

export default function ChatBubble({ message }: { message: ApiMessage }) {
  const { user } = useAuth();
  
  if (!user) return null;
  
  const isMine = message.sender_id === user.user_id;

  // Format time (e.g. "2:30 PM")
  const timeString = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`flex w-full mb-4 ${isMine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] sm:max-w-[70%] flex flex-col ${isMine ? "items-end" : "items-start"}`}>
        <div 
          className={`px-4 py-2.5 rounded-2xl ${
            isMine 
              ? "bg-[color:var(--color-primary)] text-[color:var(--color-background)] rounded-tr-sm" 
              : "bg-[color:var(--color-secondary)] text-[color:var(--color-text-primary)] border border-[color:var(--color-card)] rounded-tl-sm"
          }`}
        >
          <p className="t-body leading-relaxed whitespace-pre-wrap break-words">{message.message}</p>
        </div>
        <div className="flex items-center gap-1.5 mt-1 px-1">
          <span className="text-[10px] sm:text-xs text-[color:var(--color-text-secondary)]">{timeString}</span>
          {isMine && (
            <span className="text-[color:var(--color-text-secondary)]">
              {message.is_read ? (
                // Double check (read)
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
                  <path d="M18 6L7 17l-5-5" />
                  <path d="M22 10l-5 5-1.5-1.5" />
                </svg>
              ) : (
                // Single check (sent)
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
