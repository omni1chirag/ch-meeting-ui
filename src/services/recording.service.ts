import { RecordingStatusFilter } from "@/app/(home)/recordings/types/recording-types";
import { apiClient } from "@/lib/api-client";
import { PaginationResponse } from "@/types/common";
import { Recording, RecordingListResponse } from "@/types/recording";

export class RecordingAPI {

    /**
     * start a recording session for a meeting
     */
    static async startRecording(meetingToken: string): Promise<void> {
        try {
            await apiClient.post(`/recording/start`, {
                meeting_token: meetingToken,
            });
        } catch (error) {
            console.error('Error starting recording:', error);
            throw error;
        }
    }

    /**
     */
}


export async function fetchRecordingsByUser(
  params: {
    page?: number;
    size?: number;
    search?: string;
    status?: RecordingStatusFilter;
    sortBy?: "createdDate" | "title" | "status";
    sortDir?: "asc" | "desc";
  } = {
    page: 0,
    size: 10,
    search: "",
    status: "",
    sortBy: "createdDate",
    sortDir: "desc",
  }
): Promise<PaginationResponse<RecordingListResponse>> {
  const res = await apiClient.get(`/recordings/user`, {
    params: {
      page: params.page ?? 0,
      size: params.size ?? 10,
      search: params.search ?? "",
      status: params.status ?? "",
      sortBy: params.sortBy ?? "createdDate",
      sortDir: params.sortDir ?? "desc",
    },
  });

  if (!res.data) {
    throw new Error("Failed to fetch recordings");
  }

  return res.data;
}


export async function fetchRecordingById(recordingId: string): Promise<Recording | null> {
    try {
      const response = await apiClient.get(`/recordings/${recordingId}`);
      return response.data as Recording;
    } catch (error) {
      console.error("Error fetching recording:", error);
      throw error;
    }
}

