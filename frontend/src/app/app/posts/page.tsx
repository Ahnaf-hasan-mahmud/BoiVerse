"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ApiPost } from "@/lib/posts";
import PostCard from "@/components/posts/PostCard";
import CreatePostModal from "@/components/posts/CreatePostModal";
import { useAuth } from "@/lib/authStore";
import { getAvatarUrl } from "@/lib/posts";

export default function PostsPage() {
  const { user } = useAuth();
  
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  
  const fetchPosts = async (pageNum = 1, reset = false) => {
    if (reset) {
      setLoading(true);
      setError(null);
    }
    
    const { ok, body } = await apiFetch<any>(`/api/posts?page=${pageNum}&limit=10`);
    
    if (ok && body.data) {
      const data = body.data;
      const newPosts = data.posts || [];
      
      setPosts(prev => reset ? newPosts : [...prev, ...newPosts]);
      
      if (data.pagination) {
        setHasMore(data.pagination.current_page < data.pagination.total_pages);
      } else {
        setHasMore(false);
      }
    } else {
      if (reset) setError("Failed to load posts.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts(1, true);
  }, []);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage, false);
  };

  return (
    <div className="mx-auto max-w-2xl pb-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
          Community
        </h1>
        <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
          Share reviews, ask for recommendations, and connect with other readers.
        </p>
      </div>

      {/* Create Post Prompt */}
      {user && (
        <div className="paper-card p-4 sm:p-5 mb-8 flex items-center gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full overflow-hidden bg-[color:var(--color-card)] shrink-0">
            {getAvatarUrl(user.profile_picture) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={getAvatarUrl(user.profile_picture)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center font-display font-semibold text-lg text-[color:var(--color-primary)]">
                {user.full_name[0]}
              </div>
            )}
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="flex-1 text-left px-4 sm:px-6 py-3 rounded-full bg-[color:var(--color-secondary)] hover:bg-[color:var(--color-card)] border border-[color:var(--color-card)] transition-colors t-body text-[color:var(--color-text-secondary)]"
          >
            Start a discussion...
          </button>
        </div>
      )}

      {/* Feed */}
      {error && (
        <div className="paper-card p-6 text-center text-red-600 mb-6">{error}</div>
      )}

      {loading && page === 1 ? (
        <div className="flex justify-center py-20">
          <svg className="animate-spin h-8 w-8 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
        </div>
      ) : posts.length > 0 ? (
        <div className="space-y-6">
          {posts.map(post => (
            <PostCard 
              key={post.post_id} 
              post={post} 
              onUpdate={() => {
                // To keep it simple, we could just reload the current page, or re-fetch everything
                // but usually optimistic updates in the PostCard are enough for likes/comments.
                // We'll re-fetch page 1 just in case, but it resets the feed.
                // Actually, just let the card manage its own state for now to avoid scrolling issues.
              }} 
            />
          ))}
          
          {hasMore && (
            <div className="text-center pt-4">
              <button 
                onClick={loadMore}
                className="btn btn-secondary"
              >
                Load More
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="paper-card flex flex-col items-center justify-center p-16 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/40 mb-4" aria-hidden>
            <path d="M40 20c-11 0-20 9-20 20v10l-6 10h52l-6-10V40c0-11-9-20-20-20zM32 64h16a8 8 0 01-16 0z" />
            <path d="M40 30v10M35 35h10" />
          </svg>
          <h3 className="t-card text-[color:var(--color-primary)]">No posts yet</h3>
          <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
            Be the first to share something with the BoiVerse community!
          </p>
        </div>
      )}

      {isCreateModalOpen && (
        <CreatePostModal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setPage(1);
            fetchPosts(1, true);
          }}
        />
      )}
    </div>
  );
}