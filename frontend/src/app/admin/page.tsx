"use client";

import { useState } from "react";
import OverviewTab from "@/components/admin/OverviewTab";
import UsersTab from "@/components/admin/UsersTab";
import BooksTab from "@/components/admin/BooksTab";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "books">("overview");

  return (
    <div>
      {/* Tabs */}
      <nav className="flex gap-2 border-b border-[color:var(--color-card)] mb-8 overflow-x-auto">
        <button
          className={`px-4 py-3 font-semibold text-sm transition-colors relative whitespace-nowrap ${
            activeTab === "overview" ? "text-[color:var(--color-primary)]" : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
          }`}
          onClick={() => setActiveTab("overview")}
        >
          Platform Overview
          {activeTab === "overview" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[color:var(--color-accent)] rounded-t-full" />
          )}
        </button>
        <button
          className={`px-4 py-3 font-semibold text-sm transition-colors relative whitespace-nowrap ${
            activeTab === "users" ? "text-[color:var(--color-primary)]" : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
          }`}
          onClick={() => setActiveTab("users")}
        >
          User Management
          {activeTab === "users" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[color:var(--color-accent)] rounded-t-full" />
          )}
        </button>
        <button
          className={`px-4 py-3 font-semibold text-sm transition-colors relative whitespace-nowrap ${
            activeTab === "books" ? "text-[color:var(--color-primary)]" : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
          }`}
          onClick={() => setActiveTab("books")}
        >
          Book Inventory
          {activeTab === "books" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[color:var(--color-accent)] rounded-t-full" />
          )}
        </button>
      </nav>

      {/* Content */}
      <div className="min-h-[500px]">
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "users" && <UsersTab />}
        {activeTab === "books" && <BooksTab />}
      </div>
    </div>
  );
}
