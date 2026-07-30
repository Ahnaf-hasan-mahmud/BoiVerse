"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ApiPost, ApiComment } from "@/lib/posts";
import { getAvatarUrl, getPostImageUrl } from "@/lib/posts";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/authStore";

export default function PostCard({ 
  post, 
  onUpdate,
  autoExpandComments
}: { 
  post: ApiPost;
  onUpdate?: () => void;
  autoExpandComments?: boolean;
}) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.is_liked_by_me || false);
  const [likeCount, setLikeCount] = useState(Number(post.like_count) || 0);
  const [commentCount, setCommentCount] = useState(Number(post.comment_count) || 0);
  
  const [showComments, setShowComments] = useState(autoExpandComments || false);
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Fetch comments on mount if autoExpandComments is true
  useEffect(() => {
    let isMounted = true;
    if (autoExpandComments) {
      setLoadingComments(true);
      apiFetch<any>(`/api/posts/${post.post_id}/comments`).then(({ ok, body }) => {
        if (isMounted && ok && body.data) {
          const list = Array.isArray(body.data) ? body.data : body.data.comments || [];
          setComments(list);
        }
        if (isMounted) setLoadingComments(false);
      });
    }
    return () => { isMounted = false; };
  }, [autoExpandComments, post.post_id]);

  // Check if current user liked this post
  useEffect(() => {
    let isMounted = true;
    if (user) {
      apiFetch<any>(`/api/posts/${post.post_id}/likes`).then(({ ok, body }) => {
        if (isMounted && ok && body.data && body.data.users) {
          const liked = body.data.users.some((u: any) => u.user_id === user.user_id);
          setIsLiked(liked);
          setLikeCount(Number(body.data.like_count) || 0);
        }
      });
    }
    return () => { isMounted = false; };
  }, [post.post_id, user]);

  // Listen for real-time post updates (like count, comment count)
  useEffect(() => {
    let mounted = true;
    let handlePostUpdated: any = null;
    let currentSocket: any = null;

    import("@/lib/socket").then(({ getSocket }) => {
      const socket = getSocket();
      if (!socket || !mounted) return;
      currentSocket = socket;

      handlePostUpdated = (data: any) => {
        if (data.post_id === post.post_id) {
          if (data.like_count !== undefined) setLikeCount(Number(data.like_count));
          if (data.comment_count !== undefined) setCommentCount(Number(data.comment_count));
        }
      };

      socket.on("post_updated", handlePostUpdated);
    });

    return () => {
      mounted = false;
      if (currentSocket && handlePostUpdated) {
        currentSocket.off("post_updated", handlePostUpdated);
      }
    };
  }, [post.post_id]);

  const handleToggleLike = async () => {
    if (!user) return;
    
    const wasLiked = isLiked;
    // Optimistic update
    setIsLiked(!wasLiked);
    setLikeCount(prev => wasLiked ? Math.max(0, Number(prev) - 1) : Number(prev) + 1);
    
    const { ok } = await apiFetch(`/api/posts/${post.post_id}/like`, {
      method: wasLiked ? "DELETE" : "POST"
    });
    
    if (!ok) {
      // Revert if failed
      setIsLiked(wasLiked);
      setLikeCount(prev => wasLiked ? Number(prev) + 1 : Math.max(0, Number(prev) - 1));
    } else {
      if (onUpdate) onUpdate();
    }
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    const { ok, body } = await apiFetch<any>(`/api/posts/${post.post_id}/comments`);
    if (ok && body.data) {
      // Backend returns either array directly or { comments: [] }
      const list = Array.isArray(body.data) ? body.data : body.data.comments || [];
      setComments(list);
    }
    setLoadingComments(false);
  };

  const toggleComments = () => {
    if (!showComments && comments.length === 0) {
      fetchComments();
    }
    setShowComments(!showComments);
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submittingComment) return;
    
    setSubmittingComment(true);
    const { ok, body } = await apiFetch<any>(`/api/posts/${post.post_id}/comments`, {
      method: "POST",
      json: { content: newComment.trim() }
    });
    
    if (ok) {
      setNewComment("");
      setCommentCount(prev => prev + 1);
      fetchComments();
      if (onUpdate) onUpdate();
    }
    setSubmittingComment(false);
  };

  const deleteComment = async (commentId: number) => {
    const { ok } = await apiFetch(`/api/comments/${commentId}`, { method: "DELETE" });
    if (ok) {
      setComments(prev => prev.filter(c => c.comment_id !== commentId));
      setCommentCount(prev => Math.max(0, prev - 1));
      if (onUpdate) onUpdate();
    }
  };

  const avatarUrl = getAvatarUrl(post.author.profile_picture);
  const imageUrl = getPostImageUrl(post.image_url);

  return (
    <div className="paper-card overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full overflow-hidden bg-[color:var(--color-card)] shrink-0">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center font-display font-semibold text-[color:var(--color-primary)]">
              {post.author.full_name[0]}
            </div>
          )}
        </div>
        <div>
          <p className="font-semibold text-[color:var(--color-primary)] leading-tight">{post.author.full_name}</p>
          <Link href={`/app/posts/${post.post_id}`} className="text-xs text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition-colors hover:underline">
            {new Date(post.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
          </Link>
        </div>
      </div>

      {/* Content */}
      {post.content && (
        <div className="px-4 sm:px-5 pb-3">
          <p className="t-body whitespace-pre-wrap">{post.content}</p>
        </div>
      )}

      {/* Image */}
      {post.image_url && (
        <div className="w-full bg-[color:var(--color-background)] border-y border-[color:var(--color-card)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" className="max-h-[500px] w-full object-contain mx-auto" />
        </div>
      )}

      {/* Actions */}
      <div className="px-4 sm:px-5 py-3 border-t border-[color:var(--color-card)] flex items-center gap-6">
        <button 
          onClick={handleToggleLike}
          className={`flex items-center gap-2 t-small transition-colors ${isLiked ? 'text-[color:var(--color-primary)] font-semibold' : 'text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]'}`}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            width="28" 
            height="28" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="transition-transform active:scale-75"
          >
            <path d="M 12 5 C 8 2, 3 3, 2 5 V 17 C 3 15, 8 14, 12 17 C 16 14, 21 15, 22 17 V 5 C 21 3, 16 2, 12 5 Z" fill={isLiked ? "#9ca3af" : "none"} />
            <line x1="12" y1="5" x2="12" y2="17" />
            <path d="M 2 20 C 3 18, 8 17, 12 20 C 16 17, 21 18, 22 20" />
          </svg>
          {likeCount}
        </button>
        <button 
          onClick={toggleComments}
          className="flex items-center gap-2 t-small text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {commentCount}
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="px-4 sm:px-5 py-4 bg-[color:var(--color-secondary)]/50 border-t border-[color:var(--color-card)]">
          {/* New Comment Input */}
          <form onSubmit={submitComment} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:border-[color:var(--color-accent)] focus:ring-1 focus:ring-[color:var(--color-accent)]"
            />
            <button 
              type="submit" 
              disabled={!newComment.trim() || submittingComment}
              className="btn btn-primary !px-4 shrink-0 font-semibold"
            >
              Post
            </button>
          </form>

          {/* Comments List */}
          {loadingComments ? (
            <div className="flex justify-center py-4">
              <svg className="animate-spin h-5 w-5 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            </div>
          ) : comments.length === 0 ? (
            <p className="text-center text-sm text-[color:var(--color-text-secondary)] py-2">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.comment_id} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full overflow-hidden bg-[color:var(--color-card)] shrink-0 mt-0.5">
                    {getAvatarUrl(comment.author.profile_picture) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={getAvatarUrl(comment.author.profile_picture)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center font-display font-semibold text-xs text-[color:var(--color-primary)]">
                        {comment.author.full_name[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 bg-[color:var(--color-background)] border border-[color:var(--color-card)] rounded-2xl rounded-tl-sm px-4 py-2.5 group relative">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-semibold text-sm text-[color:var(--color-primary)]">
                        {comment.author.full_name}
                      </span>
                      <span className="text-[10px] text-[color:var(--color-text-secondary)]">
                        {new Date(comment.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-sm text-[color:var(--color-text-primary)] whitespace-pre-wrap">{comment.content}</p>
                    
                    {user && user.user_id === comment.author.user_id && (
                      <button 
                        onClick={() => deleteComment(comment.comment_id)}
                        className="absolute -right-2 -top-2 bg-[color:var(--color-background)] border border-[color:var(--color-card)] text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-50"
                        title="Delete comment"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
