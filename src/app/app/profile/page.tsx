"use client";

import { useState } from "react";
import { useCurrentUser } from "@/lib/authStore";
import DefaultAvatar from "@/components/profile/Avatar";
import BookCard from "@/components/profile/BookCard";
import EditProfileModal from "@/components/profile/EditProfileModal";
import AddBookModal from "@/components/profile/AddBookModal";
import Toast from "@/components/profile/Toast";

type Tab = "about" | "library" | "activity";

const TAB_LABELS: { key: Tab; label: string }[] = [
  { key: "about", label: "About" },
  { key: "library", label: "Library" },
  { key: "activity", label: "Activity" },
];

function formatJoined(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const { user, updateProfile, addBook, removeBook, toggleAvailable } =
    useCurrentUser();

  const [tab, setTab] = useState<Tab>("about");
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const availableCount = user.library.filter((b) => b.available).length;
  const onLoanCount = user.library.length - availableCount;

  return (
    <div className="mx-auto max-w-5xl">
      {/* ===== Cover banner ===== */}
      <section className="relative overflow-hidden rounded-3xl bg-[color:var(--color-card)] shadow-[var(--shadow-soft)]">
        {/* Cover art */}
        <div
          className="h-44 sm:h-56 w-full"
          style={{
            background:
              "linear-gradient(135deg, #102A43 0%, #1f3a5c 45%, #C49A3A 110%)",
          }}
          aria-hidden
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 800 200"
            className="h-full w-full opacity-25"
            aria-hidden
          >
            <defs>
              <pattern
                id="bookSpines"
                x="0"
                y="0"
                width="60"
                height="200"
                patternUnits="userSpaceOnUse"
              >
                <rect x="6" y="20" width="6" height="160" fill="#FCFAF5" />
                <rect x="20" y="36" width="4" height="144" fill="#FCFAF5" />
                <rect x="32" y="24" width="5" height="156" fill="#FCFAF5" />
                <rect x="44" y="44" width="4" height="136" fill="#FCFAF5" />
              </pattern>
            </defs>
            <rect width="800" height="200" fill="url(#bookSpines)" />
          </svg>
        </div>

        {/* Identity row */}
        <div className="px-6 sm:px-8 pb-8 -mt-14 sm:-mt-16 pt-10 sm:pt-16">
          {/* Top row: avatar + name + meta. Items bottom-aligned so the
              heading sits below the cover gradient, not on top of it. */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-full border-4 border-[color:var(--color-background)] bg-[color:var(--color-secondary)] overflow-hidden shadow-[var(--shadow-soft)]">
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <DefaultAvatar size={128} />
                )}
              </div>
            </div>

            {/* Name + meta (gets a full row to itself) */}
            <div className="mt-4 sm:mt-0 flex-1 min-w-0 pr-2 sm:pb-2">
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[color:var(--color-primary)] leading-tight break-words">
                {user.fullName}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 t-small text-[color:var(--color-text-secondary)]">
                <span>@{user.username}</span>
                <span aria-hidden>•</span>
                <span className="inline-flex items-center gap-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden
                  >
                    <path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13Z" />
                    <circle cx="12" cy="9" r="2.5" />
                  </svg>
                  {user.thana}, Chattogram
                </span>
                <span aria-hidden>•</span>
                <span>Joined {formatJoined(user.joinedAt)}</span>
              </div>
            </div>
          </div>

          {/* Action buttons on their own row — keeps the name uncramped */}
          <div className="mt-5 sm:mt-6 flex flex-wrap gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="btn btn-primary !py-2.5 !px-5"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M4 20h4l11-11-4-4L4 16Z" />
                </svg>
                Edit profile
              </button>
              <button
                type="button"
                className="btn btn-secondary !py-2.5 !px-5"
                aria-label="Share profile"
              >
                Share
              </button>
          </div>

          {/* Bio */}
          {user.bio && (
            <p className="mt-6 t-body text-[color:var(--color-text-primary)] text-pretty max-w-3xl">
              {user.bio}
            </p>
          )}

          {/* Stats */}
          <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:max-w-2xl">
            <Stat label="Books" value={user.library.length} />
            <Stat label="Available" value={availableCount} accent />
            <Stat label="On loan" value={onLoanCount} />
            <Stat label="Points" value={user.points} accent />
          </dl>
        </div>
      </section>

      {/* ===== Tabs ===== */}
      <nav
        role="tablist"
        aria-label="Profile sections"
        className="mt-8 border-b border-[color:var(--color-card)]"
      >
        <div className="flex gap-1 overflow-x-auto">
          {TAB_LABELS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className={`relative t-nav px-4 py-3 transition-colors ${
                  active
                    ? "text-[color:var(--color-primary)]"
                    : "text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)]"
                }`}
              >
                {t.label}
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[color:var(--color-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ===== Tab content ===== */}
      <section role="tabpanel" className="mt-8">
        {tab === "about" && <AboutTab user={user} />}

        {tab === "library" && (
          <>
            <div className="flex items-center justify-between gap-4 mb-5">
              <p className="t-body text-[color:var(--color-text-secondary)]">
                {user.library.length} book
                {user.library.length === 1 ? "" : "s"} in your collection.
              </p>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="btn btn-primary !py-2 !px-4 !text-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add book
              </button>
            </div>

            {user.library.length === 0 ? (
              <EmptyLibrary onAdd={() => setAddOpen(true)} />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {user.library.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onToggleAvailable={() => {
                      toggleAvailable(book.id);
                      setToast(
                        book.available
                          ? `Marked “${book.title}” as on loan.`
                          : `Marked “${book.title}” as available.`
                      );
                    }}
                    onRemove={() => {
                      removeBook(book.id);
                      setToast(`Removed “${book.title}” from your library.`);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "activity" && <ActivityTab />}
      </section>

      {/* ===== Modals & toast ===== */}
      <EditProfileModal
        open={editOpen}
        user={user}
        onClose={() => setEditOpen(false)}
        onSave={(patch) => {
          updateProfile(patch);
          setToast("Profile saved.");
        }}
      />

      <AddBookModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(book) => {
          addBook(book);
          setToast(`Added “${book.title}” to your library.`);
        }}
      />

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Sub-components                                */
/* -------------------------------------------------------------------------- */

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 ${
        accent
          ? "border-[color:var(--color-accent)]/40 bg-[color:var(--color-accent)]/10"
          : "border-[color:var(--color-card)] bg-[color:var(--color-background)]"
      }`}
    >
      <dt className="t-small text-[color:var(--color-text-secondary)]">
        {label}
      </dt>
      <dd className="font-display text-2xl font-semibold leading-tight text-[color:var(--color-primary)]">
        {value}
      </dd>
    </div>
  );
}

function AboutTab({
  user,
}: {
  user: ReturnType<typeof useCurrentUser>["user"];
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      <InfoCard label="Full name" value={user.fullName} />
      <InfoCard label="Username" value={`@${user.username}`} />
      <InfoCard label="Email" value={user.email} />
      <InfoCard label="Location" value={`${user.thana}, Chattogram`} />
      <InfoCard
        label="Member since"
        value={formatJoined(user.joinedAt)}
      />
      <InfoCard label="Books in library" value={String(user.library.length)} />
      <InfoCard label="Points" value={String(user.points)} />
      {user.bio && (
        <div className="sm:col-span-2 paper-card p-5">
          <span className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide">
            About me
          </span>
          <p className="t-body mt-2 text-[color:var(--color-text-primary)] text-pretty">
            {user.bio}
          </p>
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="paper-card p-5">
      <span className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide">
        {label}
      </span>
      <p className="font-display text-xl font-semibold mt-1.5 text-[color:var(--color-primary)]">
        {value}
      </p>
    </div>
  );
}

function ActivityTab() {
  // Decorative timeline so the placeholder feels lived-in.
  const items = [
    {
      title: "Added “Pachinko” to your library",
      when: "2 days ago",
      icon: "+",
    },
    {
      title: "Marked “The Night Circus” as available",
      when: "5 days ago",
      icon: "✓",
    },
    {
      title: "Updated your bio",
      when: "1 week ago",
      icon: "✎",
    },
    {
      title: "Joined BoiVerse",
      when: "8 months ago",
      icon: "★",
    },
  ];
  return (
    <ol className="paper-card p-6 sm:p-8">
      {items.map((it, i) => (
        <li
          key={i}
          className="flex gap-4 py-3 first:pt-0 last:pb-0 border-b last:border-b-0 border-[color:var(--color-card)]"
        >
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-secondary)] font-display text-base text-[color:var(--color-primary)]">
            {it.icon}
          </span>
          <div className="flex-1">
            <p className="t-nav text-[color:var(--color-primary)]">
              {it.title}
            </p>
            <p className="t-small text-[color:var(--color-text-secondary)]">
              {it.when}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function EmptyLibrary({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="paper-card flex flex-col items-center text-center p-10 sm:p-14">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 80 80"
        width="64"
        height="64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="text-[color:var(--color-primary)]/70 mb-4"
        aria-hidden
      >
        <rect x="14" y="14" width="18" height="52" rx="2" />
        <rect x="34" y="20" width="16" height="46" rx="2" />
        <rect x="52" y="26" width="14" height="40" rx="2" />
      </svg>
      <h3 className="t-card text-[color:var(--color-primary)]">
        Your shelf is empty
      </h3>
      <p className="t-body mt-2 max-w-md text-[color:var(--color-text-secondary)]">
        Start by adding the books you already own. You can mark them as
        available for exchange whenever you're ready to share.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="btn btn-primary mt-5"
      >
        Add your first book
      </button>
    </div>
  );
}