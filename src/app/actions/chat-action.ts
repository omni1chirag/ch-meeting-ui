import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { ApiResponse } from "@/types/common";
import { ChatMessage } from "@/types/meeting";
import { toast } from "sonner";

const loadChats = async (meetingId: string, identity: string): Promise<ChatMessage[]> => {
  try {
    const resp = await apiClient.get<ApiResponse<ChatMessage[]>>(
      `/chats/${meetingId}/${identity}`
    );
    return resp.data?.data ?? [];
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return [];
  }
};

export { loadChats };

