export type ApiAuthor = {
  user_id: number;
  full_name: string;
  username: string;
  profile_picture: string | null;
};

export type ApiPost = {
  post_id: number;
  content: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  comment_count: number;
  like_count: number;
  author: ApiAuthor;
  // Frontend-only state for current user
  is_liked_by_me?: boolean;
};

export type ApiComment = {
  comment_id: number;
  post_id: number;
  content: string;
  created_at: string;
  updated_at: string;
  author: ApiAuthor;
};

export function getPostImageUrl(imageUrl: string | null): string {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http")) return imageUrl;
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${API_BASE}/uploads/posts/${imageUrl}`;
}

export function getAvatarUrl(picture: string | null): string {
  if (!picture) return "";
  if (picture.startsWith("http")) return picture;
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${API_BASE}/uploads/profile/${picture}`;
}
