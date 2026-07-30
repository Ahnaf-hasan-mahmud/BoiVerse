"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ApiPost } from "@/lib/posts";
import PostCard from "@/components/posts/PostCard";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function SinglePostPage() {
  const params = useParams();
  const postId = params.id as string;
  
  const [post, setPost] = useState<ApiPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchPost = async () => {
      if (!postId) return;
      
      setLoading(true);
      setError(null);
      
      const { ok, body } = await apiFetch<any>(`/api/posts/${postId}`);
      
      if (isMounted) {
        if (ok && body.data && body.data.post) {
          setPost(body.data.post);
        } else {
          setError(body.message || "Failed to load post.");
        }
        setLoading(false);
      }
    };
    
    fetchPost();
    
    return () => {
      isMounted = false;
    };
  }, [postId]);

  return (
    <div className="mx-auto max-w-2xl pb-12">
      <div className="mb-6 flex items-center">
        <Link 
          href="/app/posts" 
          className="flex items-center gap-2 t-body text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Community
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <svg className="animate-spin h-8 w-8 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
        </div>
      ) : error || !post ? (
        <div className="paper-card p-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-red-500/50 mb-4">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h3 className="t-card text-[color:var(--color-primary)] mb-2">Post not found</h3>
          <p className="t-body text-red-600 mb-6">{error || "The post you are looking for does not exist or has been deleted."}</p>
          <Link href="/app/posts" className="btn btn-secondary">
            Return to Community
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <PostCard 
            post={post} 
            autoExpandComments={true} 
            onUpdate={() => {
              // We could re-fetch the post, but the PostCard handles its own internal state
              // well enough for likes and comments.
            }}
          />
        </div>
      )}
    </div>
  );
}
