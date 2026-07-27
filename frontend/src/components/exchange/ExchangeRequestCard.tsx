"use client";

import { useState } from "react";
import Link from "next/link";
import type { ApiExchangeDetail } from "@/lib/exchange";
import { getBookImageUrl } from "@/lib/books";
import { apiFetch } from "@/lib/api";

export default function ExchangeRequestCard({
  detail,
  type,
  onActionComplete
}: {
  detail: ApiExchangeDetail;
  type: "sent" | "received";
  onActionComplete: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { request, requester, owner, requested_book, offered_book } = detail;
  const isPending = request.status === "PENDING";
  const isAccepted = request.status === "ACCEPTED";

  const handleAction = async (action: "accept" | "reject" | "cancel" | "complete") => {
    setLoading(true);
    setError(null);
    const { ok, body } = await apiFetch(`/api/exchanges/${request.request_id}/${action}`, {
      method: "PATCH",
    });
    setLoading(false);
    if (ok) {
      onActionComplete();
    } else {
      setError(body.message || `Failed to ${action} request.`);
    }
  };

  const StatusBadge = () => {
    let color = "bg-gray-100 text-gray-800";
    if (request.status === "PENDING") color = "bg-amber-100 text-amber-800";
    if (request.status === "ACCEPTED") color = "bg-blue-100 text-blue-800";
    if (request.status === "REJECTED") color = "bg-red-100 text-red-800";
    if (request.status === "CANCELLED") color = "bg-gray-200 text-gray-800";
    if (request.status === "COMPLETED") color = "bg-green-100 text-green-800";
    
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${color}`}>
        {request.status}
      </span>
    );
  };

  return (
    <div className="paper-card p-5 sm:p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          {type === "received" ? (
            <p className="t-body text-[color:var(--color-text-primary)]">
              <span className="font-semibold">{requester.full_name}</span> wants to exchange with you.
            </p>
          ) : (
            <p className="t-body text-[color:var(--color-text-primary)]">
              You sent a request to <span className="font-semibold">{owner.full_name}</span>.
            </p>
          )}
          <p className="t-small text-[color:var(--color-text-secondary)] mt-1">
            {new Date(request.created_at).toLocaleDateString()}
          </p>
        </div>
        <StatusBadge />
      </div>

      {/* Books Comparison */}
      <div className="grid grid-cols-2 gap-4 rounded-2xl bg-[color:var(--color-secondary)] p-4 border border-[color:var(--color-card)] relative">
        {/* VS badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[color:var(--color-background)] rounded-full h-8 w-8 flex items-center justify-center border border-[color:var(--color-card)] shadow-sm z-10 t-small font-bold text-[color:var(--color-text-secondary)]">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3l4 4-4 4M3 17l4 4 4-4M7 7h14M3 17h14" /></svg>
        </div>

        {/* Their book (Requested by requester, so if type is received, it's MY book they want) */}
        <div className="flex flex-col gap-3">
          <span className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide text-center">
            {type === "received" ? "Your Book" : "Their Book"}
          </span>
          <BookPreview book={requested_book} />
        </div>

        {/* Offered book */}
        <div className="flex flex-col gap-3">
          <span className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide text-center">
            {type === "received" ? "They Offer" : "You Offer"}
          </span>
          <BookPreview book={offered_book} />
        </div>
      </div>

      {error && (
        <p className="t-small text-red-600 bg-red-50 p-2 rounded-lg">{error}</p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-4 border-t border-[color:var(--color-card)] pt-5">
        {isPending && (
          <div className="bg-[color:var(--color-secondary)] text-[color:var(--color-text-secondary)] text-sm p-3 rounded-lg flex items-center justify-center text-center">
            Messaging will be available after the owner accepts this request.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          {type === "received" && isPending && (
            <>
              <button 
                onClick={() => handleAction("reject")} 
                disabled={loading}
                className="btn btn-secondary !py-2"
              >
                Decline
              </button>
              <button 
                onClick={() => handleAction("accept")} 
                disabled={loading}
                className="btn btn-primary !py-2"
              >
                Accept Exchange
              </button>
            </>
          )}

          {type === "sent" && isPending && (
            <button 
              onClick={() => handleAction("cancel")} 
              disabled={loading}
              className="btn btn-secondary !py-2"
            >
              Cancel Request
            </button>
          )}

          {type === "received" && isAccepted && (
            <button 
              onClick={() => handleAction("complete")} 
              disabled={loading}
              className="btn btn-primary !py-2 w-full sm:w-auto"
            >
              Mark as Completed
            </button>
          )}

          {!isPending && (
            <Link 
              href={`/app/messages?request_id=${request.request_id}`} 
              className="btn btn-secondary !py-2 w-full sm:w-auto text-center"
            >
              Open Chat
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function BookPreview({ book }: { book: any }) {
  return (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="h-24 w-16 bg-[color:var(--color-card)] rounded overflow-hidden shadow-sm">
        {book.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={getBookImageUrl(book.image_url)} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
          </div>
        )}
      </div>
      <div>
        <p className="font-display font-semibold text-[color:var(--color-primary)] text-sm line-clamp-2 leading-snug">{book.title}</p>
        <p className="text-xs text-[color:var(--color-text-secondary)] mt-0.5">{book.author}</p>
      </div>
    </div>
  );
}
