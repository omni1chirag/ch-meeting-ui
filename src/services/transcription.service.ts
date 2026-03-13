import { apiClient } from "@/lib/api-client";
import { TranscriptionListResponse } from "@/types/transcription";

export async function fetchTranscriptions(
  meetingId: string,
  participantId: string
): Promise<TranscriptionListResponse[]> {
  const res = await apiClient.get(
    `/transcriptions/${meetingId}/${participantId}`
  );

  if (!res.data) {
    throw new Error("Failed to fetch users");
  }

  return res.data?.data;
}
