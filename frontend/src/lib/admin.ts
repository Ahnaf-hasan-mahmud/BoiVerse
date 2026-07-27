export type AdminDashboardStats = {
  total_users: number;
  active_users: number;
  suspended_users: number;
  total_books: number;
  available_books: number;
  total_posts: number;
  total_comments: number;
  total_likes: number;
  total_exchange_requests: number;
  completed_exchanges: number;
};

export type AdminUser = {
  user_id: number;
  full_name: string;
  username: string;
  email: string;
  location: string | null;
  profile_picture: string | null;
  bio: string | null;
  points: number;
  role: string;
  status: string;
  created_at: string;
};

export type AdminBook = {
  book_id: number;
  owner_id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  book_condition: string;
  availability: string;
  image_url: string | null;
  is_archived: boolean | number;
  created_at: string;
};
