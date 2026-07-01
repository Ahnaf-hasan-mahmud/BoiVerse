"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MobileNav from "./MobileNav";

/**
 * App chrome for everything under /app.
 * - Desktop: persistent sidebar + topbar strip.
 * - Tablet/Mobile: topbar with hamburger that opens a drawer.
 *
 * Pages render inside the right-hand pane via {children}.
 */
export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[color:var(--color-background)] text-[color:var(--color-text-primary)]">
      <Sidebar />
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="lg:pl-64">
        <Topbar onOpenMenu={() => setMobileOpen(true)} />
        <main className="px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}