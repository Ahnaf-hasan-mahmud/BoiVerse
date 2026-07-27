"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { AdminBook } from "@/lib/admin";
import { getBookImageUrl } from "@/lib/books";

export default function BooksTab() {
  const [books, setBooks] = useState<AdminBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const fetchBooks = async (pageNum = 1) => {
    setLoading(true);
    const { ok, body } = await apiFetch<any>(`/api/admin/books?page=${pageNum}`);
    if (ok && body.data) {
      setBooks(body.data.books || []);
      if (body.data.pagination) {
        setTotalPages(body.data.pagination.total_pages);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBooks(page);
  }, [page]);

  const toggleArchive = async (bookId: number, currentlyArchived: boolean | number) => {
    const action = currentlyArchived ? "unarchive" : "archive";
    
    // Optimistic
    setBooks(prev => prev.map(b => b.book_id === bookId ? { ...b, is_archived: !currentlyArchived } : b));
    
    const { ok } = await apiFetch(`/api/admin/books/${bookId}/${action}`, { method: "PATCH" });
    if (!ok) {
      setBooks(prev => prev.map(b => b.book_id === bookId ? { ...b, is_archived: currentlyArchived } : b));
      alert(`Failed to ${action} book.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-[color:var(--color-primary)]">Book Inventory</h2>
      </div>

      <div className="paper-card overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-[color:var(--color-secondary)] border-b border-[color:var(--color-card)]">
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Book</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Condition</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Availability</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Added</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--color-card)]">
            {loading && books.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-[color:var(--color-text-secondary)]">Loading...</td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-[color:var(--color-text-secondary)]">No books found.</td></tr>
            ) : (
              books.map(b => (
                <tr key={b.book_id} className={`hover:bg-[color:var(--color-secondary)]/30 transition-colors ${b.is_archived ? 'opacity-60 bg-gray-50' : ''}`}>
                  <td className="p-4 flex items-center gap-3">
                    <div className="h-12 w-8 rounded bg-[color:var(--color-card)] overflow-hidden shrink-0">
                      {b.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getBookImageUrl(b.image_url)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs text-gray-400">
                          ?
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[color:var(--color-primary)] line-clamp-1">{b.title}</p>
                      <p className="text-xs text-[color:var(--color-text-secondary)]">by {b.author} • {b.genre}</p>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-[color:var(--color-text-primary)]">
                    {b.book_condition.replace('_', ' ')}
                  </td>
                  <td className="p-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      b.availability === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
                      b.availability === 'EXCHANGED' ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {b.availability}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-[color:var(--color-text-secondary)]">
                    {new Date(b.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => toggleArchive(b.book_id, b.is_archived)}
                      className={`text-sm font-semibold hover:underline ${b.is_archived ? 'text-green-600' : 'text-red-500'}`}
                    >
                      {b.is_archived ? 'Restore' : 'Archive'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="btn btn-secondary !py-1 !px-3"
          >
            Prev
          </button>
          <span className="flex items-center text-sm font-medium px-4">Page {page} of {totalPages}</span>
          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="btn btn-secondary !py-1 !px-3"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
