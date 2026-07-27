"use client";

import { useAuth } from "@/lib/authStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== "ADMIN") {
        router.replace("/app");
      } else {
        setAuthorized(true);
      }
    }
  }, [user, isLoading, router]);

  if (isLoading || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[color:var(--color-background)]">
        <svg className="animate-spin h-8 w-8 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[color:var(--color-background)]">
      {/* Admin Topbar */}
      <header className="bg-[#102A43] text-white py-4 px-6 sm:px-10 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/app" className="font-display font-bold text-2xl tracking-tight text-white hover:text-gray-200">
            BoiVerse <span className="text-red-400">Admin</span>
          </Link>
        </div>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/app" className="text-gray-300 hover:text-white transition-colors">
            Exit to App
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
