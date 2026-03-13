import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import { ParticipantBasicInfoResponse } from "@/types/meeting";
import { toast } from "sonner";

export async function fetchParticipantBasicInfos(
  meetingId: string
): Promise<ParticipantBasicInfoResponse[]> {
  try {
    const res = await apiClient.get<{ data: ParticipantBasicInfoResponse[] }>(
      `/meetings/${meetingId}/participants/info`
    );
    return res.data.data;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return [];
  }
}
