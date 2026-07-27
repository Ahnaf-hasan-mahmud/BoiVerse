"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { AdminUser } from "@/lib/admin";
import { getAvatarUrl } from "@/lib/posts"; // re-using the helper

export default function UsersTab() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  
  const fetchUsers = async (pageNum = 1, searchQuery = "") => {
    setLoading(true);
    const { ok, body } = await apiFetch<any>(`/api/admin/users?page=${pageNum}&search=${encodeURIComponent(searchQuery)}`);
    if (ok && body.data) {
      setUsers(body.data.users || []);
      if (body.data.pagination) {
        setTotalPages(body.data.pagination.total_pages);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers(page, search);
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers(1, search);
  };

  const toggleStatus = async (userId: number, currentStatus: string) => {
    const action = currentStatus === "ACTIVE" ? "suspend" : "activate";
    
    // Optimistic update
    setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, status: currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : u));
    
    const { ok } = await apiFetch(`/api/admin/users/${userId}/${action}`, { method: "PATCH" });
    if (!ok) {
      // Revert if failed
      setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, status: currentStatus } : u));
      alert(`Failed to ${action} user.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-[color:var(--color-primary)]">User Management</h2>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input 
            type="search" 
            placeholder="Search username or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-[color:var(--color-card)] bg-[color:var(--color-background)] px-4 py-2 text-sm focus:outline-none focus:border-[color:var(--color-accent)]"
          />
          <button type="submit" className="btn btn-secondary !py-2">Search</button>
        </form>
      </div>

      <div className="paper-card overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-[color:var(--color-secondary)] border-b border-[color:var(--color-card)]">
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">User</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Role</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Points</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Joined</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm">Status</th>
              <th className="p-4 font-semibold text-[color:var(--color-text-secondary)] text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--color-card)]">
            {loading && users.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-[color:var(--color-text-secondary)]">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-[color:var(--color-text-secondary)]">No users found.</td></tr>
            ) : (
              users.map(u => (
                <tr key={u.user_id} className="hover:bg-[color:var(--color-secondary)]/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[color:var(--color-card)] overflow-hidden shrink-0">
                      {u.profile_picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getAvatarUrl(u.profile_picture)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center font-display font-semibold text-[color:var(--color-primary)]">
                          {u.full_name[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[color:var(--color-primary)]">{u.full_name}</p>
                      <p className="text-xs text-[color:var(--color-text-secondary)]">@{u.username} • {u.email}</p>
                    </div>
                  </td>
                  <td className="p-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-[color:var(--color-primary)] font-medium">{u.points}</td>
                  <td className="p-4 text-sm text-[color:var(--color-text-secondary)]">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${u.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {u.role !== 'ADMIN' && (
                      <button 
                        onClick={() => toggleStatus(u.user_id, u.status)}
                        className={`text-sm font-semibold hover:underline ${u.status === 'ACTIVE' ? 'text-red-500' : 'text-green-500'}`}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                    )}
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
