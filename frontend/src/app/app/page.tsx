"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authStore";
import { apiFetch } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getAvatarUrl(picture: string | null): string {
  if (!picture) return "";
  if (picture.startsWith("http")) return picture;
  return `${API_BASE}/uploads/profile/${picture}`;
}

type TopContributor = {
  user_id: number;
  full_name: string;
  username: string;
  profile_picture: string | null;
  points: number;
};

export default function AppHomePage() {
  const { user } = useAuth();
  const [topContributors, setTopContributors] = useState<TopContributor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopContributors() {
      const { ok, body } = await apiFetch<{ users: TopContributor[] }>("/api/users/top-contributors");
      if (ok && body.data) {
        setTopContributors(body.data.users);
      }
      setLoading(false);
    }
    fetchTopContributors();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-12">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[color:var(--color-card)] shadow-[var(--shadow-soft)] p-8 sm:p-12">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{ background: "linear-gradient(135deg, #102A43 0%, #1f3a5c 45%, #C49A3A 110%)" }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
              Welcome back, {user?.full_name?.split(" ")[0] || "Reader"}!
            </h1>
            <p className="t-body mt-2 text-[color:var(--color-text-secondary)] max-w-xl">
              Ready to find your next great read? Explore what your community in Chattogram is sharing right now.
            </p>
          </div>
          <Link href="/app/library" className="btn btn-primary whitespace-nowrap !px-8 !py-3">
            Browse Library
          </Link>
        </div>
      </section>

      {/* Quick Stats / Info */}
      <section className="grid sm:grid-cols-3 gap-6">
        <div className="paper-card p-6 border-t-4 border-t-[color:var(--color-accent)]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Share Your Books</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Have books gathering dust? Add them to your library and let others read them.
          </p>
          <Link href="/app/profile?tab=library" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            Go to My Library →
          </Link>
        </div>
        <div className="paper-card p-6 border-t-4 border-t-[#2E5EAA]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Request Exchanges</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Find a book you like? Request it from the owner and arrange an exchange.
          </p>
          <Link href="/app/exchange" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            View Requests →
          </Link>
        </div>
        <div className="paper-card p-6 border-t-4 border-t-[#1f3a5c]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Connect with Readers</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Message other readers to coordinate pickups and discuss your favorite reads.
          </p>
          <Link href="/app/messages" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            Open Messages →
          </Link>
        </div>
      </section>

      {/* Top Contributors */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-semibold text-[color:var(--color-primary)] flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[color:var(--color-accent)]" aria-hidden>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Top Contributors
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="paper-card p-5 flex items-center gap-4 animate-pulse">
                <div className="h-12 w-12 rounded-full bg-[color:var(--color-secondary)] shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[color:var(--color-secondary)] rounded w-3/4" />
                  <div className="h-3 bg-[color:var(--color-secondary)] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : topContributors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {topContributors.map((contributor, index) => {
              const avatar = getAvatarUrl(contributor.profile_picture);
              return (
                <Link key={contributor.user_id} href={`/app/users/${contributor.user_id}`} className="paper-card p-4 flex items-center gap-4 group hover:border-[color:var(--color-accent)] transition-colors">
                  <div className="relative shrink-0">
                    <div className="h-12 w-12 rounded-full overflow-hidden bg-[color:var(--color-secondary)] border-2 border-transparent group-hover:border-[color:var(--color-accent)] transition-colors">
                      {avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatar} alt={contributor.full_name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center font-display font-semibold text-[color:var(--color-primary)]">
                          {contributor.full_name[0]}
                        </div>
                      )}
                    </div>
                    {/* Rank Badge */}
                    <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[color:var(--color-accent)] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[color:var(--color-background)] shadow-sm">
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-sm text-[color:var(--color-primary)] truncate group-hover:text-[color:var(--color-accent)] transition-colors">
                      {contributor.full_name}
                    </h3>
                    <p className="text-xs text-[color:var(--color-text-secondary)] mt-0.5 truncate flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      </svg>
                      {contributor.points} points
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="paper-card p-8 text-center text-sm text-[color:var(--color-text-secondary)]">
            No contributors found yet! Start exchanging books to earn points.
          </div>
        )}
      </section>
    </div>
  );
}