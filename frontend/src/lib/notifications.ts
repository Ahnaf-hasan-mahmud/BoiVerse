export type ApiNotification = {
  notification_id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  reference_id: number | null;
  is_read: boolean | number;
  created_at: string;
};
