export type SocketMessage = {
  id: string;
  type: string;
  data: unknown;
};

export type SocketEvent = {
  id: string;
  type: string;
  data: unknown;
};

export type NotificationMessage = {
  title?: string;
  message?: string;
  tags?: Record<string, string>;
  actions?: NotificationAction[];
};

export type NotificationAction = {
  title: string;
  theme?: "primary" | "secondary" | "danger";
  type: "route" | "api";
  url?: string;
};

export const ACTION_THEME_CLASS: Record<
  NonNullable<NotificationAction["theme"]>,
  string
> = {
  primary:
    "bg-green-600 text-white hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 shadow-md",
  secondary:
    "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100  dark:bg-muted dark:hover:bg-muted/70 shadow-sm",
  danger:
    "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 shadow-md",
};


export interface NotificationListResponse {
  notificationId: string;
  title: string;
  message: string;
  type: string;
  sendAt: string;
  read: boolean;
  readAt?: string | null;
}
