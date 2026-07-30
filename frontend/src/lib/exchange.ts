export type ApiExchangeRequest = {
  request_id: number;
  requester_id: number;
  owner_id: number;
  requested_book_id: number;
  offered_book_id: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  created_at: string;
  completed_at: string | null;
};

export type ApiExchangeDetail = {
  request: ApiExchangeRequest;
  requester: {
    user_id: number;
    full_name: string;
    username: string;
    profile_picture: string | null;
  };
  owner: {
    user_id: number;
    full_name: string;
    username: string;
    profile_picture: string | null;
  };
  requested_book: {
    book_id: number;
    title: string;
    author: string;
    genre: string;
    image_url: string | null;
    availability: string;
  };
  offered_book: {
    book_id: number;
    title: string;
    author: string;
    genre: string;
    image_url: string | null;
    availability: string;
  };
};
