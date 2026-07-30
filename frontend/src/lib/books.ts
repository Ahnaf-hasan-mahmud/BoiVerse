/**
 * Single source of truth for the Book type and its enums.
 * The auth store, the profile page, and the future REST API
 * should all import from this file.
 */
export const BOOK_CONDITIONS = [
  "Like new",
  "Very good",
  "Good",
  "Acceptable",
  "Worn",
] as const;

export type Condition = (typeof BOOK_CONDITIONS)[number];

export const BOOK_GENRES = [
  "Fiction",
  "Non-fiction",
  "Mystery",
  "Fantasy",
  "Sci-Fi",
  "Romance",
  "Thriller",
  "Biography",
  "History",
  "Poetry",
  "Self-help",
  "Classic",
  "Other",
] as const;

export type Genre = (typeof BOOK_GENRES)[number];

export type Book = {
  id: string;
  cover: string;
  title: string;
  author: string;
  genre: string;
  condition: Condition;
  available: boolean;
  description: string;
};

/**
 * Shape returned by every /api/books endpoint.
 * book_id, book_condition, availability, image_url are the backend field names.
 */
export type ApiBook = {
  book_id: number;
  title: string;
  author: string;
  genre: string;
  description: string | null;
  book_condition: string;
  /** "AVAILABLE" | "PENDING" | "EXCHANGED" */
  availability: string;
  image_url: string | null;
  created_at: string;
  owner_id?: number;
  owner_name?: string;
  owner_username?: string;
  owner_picture?: string | null;
  owner_location?: string | null;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/** Returns the full URL for a book cover image stored on the backend. */
export function getBookImageUrl(image_url: string | null | undefined): string {
  if (!image_url) return "";
  if (image_url.startsWith("http")) return image_url;
  return `${API_BASE}/uploads/books/${image_url}`;
}