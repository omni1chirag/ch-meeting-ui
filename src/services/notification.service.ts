import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { PaginationResponse } from "@/types/common";
import { NotificationListResponse } from "@/types/notification";
import { toast } from "sonner";

export async function fetchNotifications(
  params: { page?: number; size?: number } = { page: 1, size: 10 },
): Promise<PaginationResponse<NotificationListResponse> | undefined> {
  try {
    const res = await apiClient.get(`/notifications`, {
      params,
    });
    return res.data?.data;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return undefined;
  }
}

export async function fetchNotificationCount(type: string): Promise<number> {
  try {
    const res = await apiClient.get(`/notifications/${type}/count`);
    const { count } = res.data?.data;
    return count || 0;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return 0;
  }
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  try {
    await apiClient.patch(`/notifications/${id}/read`);
    toast.success("Notification marked as read successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Failed to mark notification as read");
    } else {
      toast.error("Failed to mark notification as read");
    }
    return false;
  }
}

export async function markNotificationsAsRead(
  notificationIds: string[],
): Promise<boolean> {
  try {
    await apiClient.patch(`/notifications/read`, { notificationIds });
    toast.success("Notifications marked as read successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Failed to mark notification as read");
    } else {
      toast.error("Failed to mark notification as read");
    }
    return false;
  }
}

export async function deleteNotifications(
  notificationIds: string[],
): Promise<boolean> {
  try {
    await apiClient.delete(`/notifications/delete`, {
      data: { notificationIds },
    });
    toast.success("Notifications deleted successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Failed to delete notification");
    } else {
      toast.error("Failed to delete notification");
    }
    return false;
  }
}

export async function deleteNotification(id: string): Promise<boolean> {
  try {
    await apiClient.delete(`/notifications/${id}`);
    toast.success("Notification deleted successfully");
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Failed to delete notification");
    } else {
      toast.error("Failed to delete notification");
    }
    return false;
  }
}
