export type ApiConversation = {
  request_id: number;
  status: string;
  last_message_id: number;
  last_message: string;
  last_message_time: string;
  sender_id: number;
  other_user_id: number;
  other_user_name: string;
  other_user_username: string;
  other_user_picture: string | null;
  unread_count: number;
};

export type ApiMessage = {
  message_id: number;
  request_id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  is_read: boolean | number; // MySQL TINYINT can be returned as 1/0
  created_at: string;
};
