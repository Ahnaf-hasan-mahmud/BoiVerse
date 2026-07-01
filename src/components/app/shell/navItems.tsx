import type { ReactNode } from "react";

export type NavItem = {
  href: string;
  label: string;
  /** Render the icon. Returning a ReactNode keeps us free to use
   *  multi-shape glyphs (circle + path) when a single path isn't enough. */
  icon: ReactNode;
};

/* -------------------------------------------------------------------------- */
/* Reusable 24x24 stroke-icon factory.                                        */
/* -------------------------------------------------------------------------- */
function strokeIcon(d: string, key?: string) {
  return (
    <svg
      key={key}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Primary in-app navigation. Mirrors the spec:                               */
/* Home, My Library, Search Books, Book Exchange, Posts, Messages,            */
/* Notifications, Profile, Settings.                                          */
/* -------------------------------------------------------------------------- */
export const NAV_ITEMS: NavItem[] = [
  {
    href: "/app",
    label: "Home",
    icon: strokeIcon("M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1Z"),
  },
  {
    href: "/app/library",
    label: "My Library",
    icon: strokeIcon("M4 4h4v16H4zM10 4h4v16h-4zM14 5l5 1.5-2.8 15.5-5-1.5z"),
  },
  {
    href: "/app/search",
    label: "Search Books",
    icon: strokeIcon(
      "M11 4a7 7 0 1 1-4.95 11.95l-3.55 3.55a1 1 0 0 1-1.4-1.4l3.55-3.55A7 7 0 0 1 11 4Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"
    ),
  },
  {
    href: "/app/exchange",
    label: "Book Exchange",
    icon: strokeIcon("M7 7h11l-2-2M17 17H6l2 2"),
  },
  {
    href: "/app/posts",
    label: "Posts",
    icon: strokeIcon("M5 5h14v10H7l-2 2Z"),
  },
  {
    href: "/app/messages",
    label: "Messages",
    icon: strokeIcon("M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4 3v-3H6a2 2 0 0 1-2-2Z"),
  },
  {
    href: "/app/notifications",
    label: "Notifications",
    icon: strokeIcon(
      "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Zm4 3a2 2 0 0 0 4 0"
    ),
  },
  {
    href: "/app/profile",
    label: "Profile",
    icon: strokeIcon(
      "M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4 0-7 2-7 5v1h14v-1c0-3-3-5-7-5Z"
    ),
  },
  {
    href: "/app/settings",
    label: "Settings",
    /* Clean gear with hollow center */
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.4 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.4l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.6 7l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
      </svg>
    ),
  },
];