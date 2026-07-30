"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ApiExchangeDetail } from "@/lib/exchange";
import ExchangeRequestCard from "@/components/exchange/ExchangeRequestCard";
import Link from "next/link";

export default function ExchangePage() {
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  
  const [requests, setRequests] = useState<ApiExchangeDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    setRequests([]);

    const { ok, body } = await apiFetch<{ requests: ApiExchangeDetail[] }>(`/api/exchanges/${activeTab}`);
    
    if (!ok || !body.data) {
      setError("Failed to load requests.");
      setLoading(false);
      return;
    }

    // The endpoint returns { requests: [...] }
    try {
      setRequests(body.data.requests || []);
    } catch (err) {
      setError("Failed to load request details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
          Exchange Requests
        </h1>
        <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
          Manage books you want to trade and offers you've received.
        </p>
      </div>

      {/* Tabs */}
      <nav className="flex gap-2 border-b border-[color:var(--color-card)] mb-6">
        <button
          className={`px-4 py-3 font-semibold text-sm transition-colors relative ${
            activeTab === "received" ? "text-[color:var(--color-primary)]" : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
          }`}
          onClick={() => setActiveTab("received")}
        >
          Received Offers
          {activeTab === "received" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[color:var(--color-accent)] rounded-t-full" />
          )}
        </button>
        <button
          className={`px-4 py-3 font-semibold text-sm transition-colors relative ${
            activeTab === "sent" ? "text-[color:var(--color-primary)]" : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
          }`}
          onClick={() => setActiveTab("sent")}
        >
          Sent Requests
          {activeTab === "sent" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[color:var(--color-accent)] rounded-t-full" />
          )}
        </button>
      </nav>

      {/* Content */}
      <div className="min-h-[300px]">
        {error && (
          <div className="paper-card p-6 text-center text-red-600 mb-6">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <svg className="animate-spin h-8 w-8 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map(req => (
              <ExchangeRequestCard 
                key={req.request.request_id}
                detail={req}
                type={activeTab}
                onActionComplete={fetchRequests}
              />
            ))}
          </div>
        ) : (
          <div className="paper-card flex flex-col items-center justify-center p-12 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/40 mb-4" aria-hidden>
              <rect x="20" y="20" width="40" height="30" rx="4" />
              <path d="M20 30l20 12 20-12" />
            </svg>
            <h3 className="t-card text-[color:var(--color-primary)]">
              {activeTab === "received" ? "No received offers" : "No sent requests"}
            </h3>
            <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
              {activeTab === "received" 
                ? "You haven't received any exchange offers yet. Make sure your books are marked as 'Available'." 
                : "You haven't requested any books yet."}
            </p>
            {activeTab === "sent" && (
              <Link href="/app/library" className="btn btn-secondary mt-6">
                Browse Library
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}