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