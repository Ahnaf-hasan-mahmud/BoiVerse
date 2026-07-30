"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/authStore";
import type { ApiConversation, ApiMessage } from "@/lib/messages";
import ChatBubble from "@/components/messages/ChatBubble";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getAvatarUrl(picture: string | null): string {
  if (!picture) return "";
  if (picture.startsWith("http")) return picture;
  return `${API_BASE}/uploads/profile/${picture}`;
}

function MessagesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  
  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [activeReqId, setActiveReqId] = useState<number | null>(null);
  
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch conversation list
  const fetchConversations = async () => {
    const { ok, body } = await apiFetch<{ conversations?: ApiConversation[] }>("/api/messages/conversations");
    if (ok && body.data) {
      // The backend returns an array directly according to controller, wait let's check
      // Actually backend returns { success: true, data: { conversations } } or similar.
      // If body.data is an array (some APIs do this), we handle both:
      const list = Array.isArray(body.data) ? body.data : (body.data as any).conversations || [];
      setConversations(list);
    }
    setLoadingList(false);
  };

  useEffect(() => {
    fetchConversations();
    // Poll list every 15s to update unread counts and last message
    const timer = setInterval(fetchConversations, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const reqIdParam = searchParams.get('request_id');
    if (reqIdParam && !activeReqId) {
      setActiveReqId(Number(reqIdParam));
    }
  }, [searchParams, activeReqId]);

  // 2. Fetch messages for active conversation
  const fetchMessages = async (reqId: number, isInitial = false) => {
    if (isInitial) setLoadingChat(true);
    
    const { ok, body } = await apiFetch<any>(`/api/messages/${reqId}`);
    if (ok && body.data) {
      const msgs = Array.isArray(body.data) ? body.data : body.data.messages || [];
      setMessages(msgs);
      
      // Mark unread messages as read
      if (user) {
        const unreadIds = msgs
          .filter((m: ApiMessage) => m.receiver_id === user.user_id && !m.is_read)
          .map((m: ApiMessage) => m.message_id);
          
        if (unreadIds.length > 0) {
          Promise.all(unreadIds.map((id: number) => 
            apiFetch(`/api/messages/${id}/read`, { method: "PATCH" })
          )).then(() => {
            // Update list to clear unread bubble
            setConversations(prev => prev.map(c => 
              c.request_id === reqId ? { ...c, unread_count: 0 } : c
            ));
          });
        }
      }
    }
    if (isInitial) setLoadingChat(false);
  };

  useEffect(() => {
    if (activeReqId) {
      fetchMessages(activeReqId, true);
      // Poll chat every 5s
      const timer = setInterval(() => fetchMessages(activeReqId, false), 5000);
      return () => clearInterval(timer);
    } else {
      setMessages([]);
    }
  }, [activeReqId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 3. Send message
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!activeReqId || !text || sending) return;

    if (text.length > 1000) {
      setError("Message cannot exceed 1000 characters.");
      return;
    }

    setSending(true);
    setError(null);
    const { ok, body } = await apiFetch("/api/messages", {
      method: "POST",
      json: {
        request_id: activeReqId,
        message: newMessage.trim(),
      },
    });

    if (ok && body.data) {
      setNewMessage("");
      // Optimistically add to list or just refetch
      fetchMessages(activeReqId, false);
      fetchConversations(); // update sidebar latest message
    } else {
      setError(body.message || "Failed to send message");
    }
    setSending(false);
  };

  const activeConv = conversations.find(c => c.request_id === activeReqId);

  return (
    <div className="mx-auto max-w-6xl h-[calc(100vh-140px)] min-h-[500px]">
      <div className="paper-card h-full flex overflow-hidden">
        
        {/* LEFT SIDEBAR: Conversations List */}
        <div className={`w-full sm:w-80 flex-shrink-0 border-r border-[color:var(--color-card)] flex flex-col ${activeReqId ? 'hidden sm:flex' : 'flex'}`}>
          <div className="p-4 sm:p-5 border-b border-[color:var(--color-card)] flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[color:var(--color-primary)]">Messages</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {loadingList ? (
              <div className="flex justify-center p-8">
                <svg className="animate-spin h-6 w-6 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center">
                <p className="t-small text-[color:var(--color-text-secondary)]">
                  No conversations yet. Start an exchange to message other readers.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[color:var(--color-card)]/50">
                {conversations.map((conv) => {
                  const avatar = getAvatarUrl(conv.other_user_picture);
                  const isActive = activeReqId === conv.request_id;
                  
                  return (
                    <li key={conv.request_id}>
                      <button 
                        onClick={() => setActiveReqId(conv.request_id)}
                        className={`w-full text-left p-4 flex gap-3 items-center transition-colors hover:bg-[color:var(--color-secondary)] ${
                          isActive ? 'bg-[color:var(--color-secondary)]' : ''
                        }`}
                      >
                        <div className="relative shrink-0">
                          <div className="h-12 w-12 rounded-full overflow-hidden bg-[color:var(--color-card)]">
                            {avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={avatar} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center font-display font-semibold text-lg text-[color:var(--color-primary)]">
                                {conv.other_user_name[0]}
                              </div>
                            )}
                          </div>
                          {conv.unread_count > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-[color:var(--color-background)]">
                              {conv.unread_count}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <p className="font-semibold text-[color:var(--color-primary)] truncate text-sm">
                              {conv.other_user_name}
                            </p>
                            <span className="text-[10px] text-[color:var(--color-text-secondary)] shrink-0 ml-2">
                              {new Date(conv.last_message_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${conv.unread_count > 0 ? 'text-[color:var(--color-primary)] font-semibold' : 'text-[color:var(--color-text-secondary)]'}`}>
                            {conv.last_message ? (
                              <>{conv.sender_id === user?.user_id ? 'You: ' : ''}{conv.last_message}</>
                            ) : (
                              <span className="italic">No messages yet</span>
                            )}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Active Chat */}
        <div className={`flex-1 flex flex-col bg-[color:var(--color-background)] ${!activeReqId ? 'hidden sm:flex' : 'flex'}`}>
          {!activeReqId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[color:var(--color-text-secondary)]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4 opacity-40">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <p className="t-body">Select a conversation to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[color:var(--color-card)] flex items-center gap-3 bg-[color:var(--color-background)]">
                <button 
                  className="sm:hidden p-2 -ml-2 text-[color:var(--color-text-secondary)] hover:bg-[color:var(--color-secondary)] rounded-lg"
                  onClick={() => setActiveReqId(null)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <div className="h-10 w-10 rounded-full overflow-hidden bg-[color:var(--color-card)]">
                  {getAvatarUrl(activeConv?.other_user_picture || null) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getAvatarUrl(activeConv?.other_user_picture || null)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center font-display font-semibold text-[color:var(--color-primary)]">
                      {activeConv?.other_user_name[0]}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-[color:var(--color-primary)] leading-tight">{activeConv?.other_user_name}</h3>
                  <p className="text-xs text-[color:var(--color-text-secondary)]">Exchange #{activeReqId}</p>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[color:var(--color-secondary)]/30">
                {loadingChat ? (
                  <div className="flex justify-center py-10">
                    <svg className="animate-spin h-6 w-6 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-10 text-[color:var(--color-text-secondary)] t-small">
                    No messages yet. Send a message to coordinate your exchange!
                  </div>
                ) : (
                  <div className="flex flex-col justify-end min-h-full">
                    {messages.map((msg) => (
                      <ChatBubble key={msg.message_id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-[color:var(--color-card)] bg-[color:var(--color-background)]">
                {error && <p className="text-xs text-red-500 mb-2 px-2">{error}</p>}
                
                {/* Disable if exchange is completed, cancelled or rejected */}
                {(activeConv && ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(activeConv.status)) ? (
                  <div className="p-3 text-center text-sm text-[color:var(--color-text-secondary)] bg-[color:var(--color-secondary)] rounded-xl border border-[color:var(--color-card)]">
                    This exchange is no longer active. This conversation is now read-only.
                  </div>
                ) : (
                  <form onSubmit={handleSend} className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--color-accent)] focus:ring-1 focus:ring-[color:var(--color-accent)]"
                    />
                    <button 
                      type="submit" 
                      disabled={!newMessage.trim() || sending}
                      className="btn btn-primary !px-4 sm:!px-6 shrink-0 flex items-center justify-center"
                    >
                      {sending ? (
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:mr-1.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                      )}
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <MessagesContent />
    </Suspense>
  );
}