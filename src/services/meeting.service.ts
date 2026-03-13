import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import type { Participant } from "@/lib/validations/meeting";
import { ApiResponse } from "@/types/common";
import type {
  LobbyRoomResponse,
  Meeting,
  MeetingDetails,
  MeetingFilters,
  MeetingRoomResponse,
  ParticipantLobbyInfo,
  ReferenceMeetingRequest,
} from "@/types/meeting";
import axios from "axios";
import { toast } from "sonner";

// -------------------------------
// Interfaces
// -------------------------------
interface CreateMeetingPayload {
  hostId: string;
  subject: string;
  scheduledStartTime: string; // ISO string
  scheduledEndTime: string; // ISO string
  meetingDetails: MeetingDetails;
  participants?: Participant[];
}

export interface FetchUserMeetingsParams extends MeetingFilters {
  page?: number; // 1-based for UI
  size?: number; // default 10
  userId?: string;
  type?: string;
  timezone?: string;
}

export interface UpdateMeetingPayload {
  subject?: string;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  meetingDetails?: Partial<MeetingDetails>;
}

interface CancelMeetingPayload {
  reason: string;
}

export interface FetchUserMeetingsParams extends MeetingFilters {
  page?: number;
  size?: number;
}

// -------------------------------
// CREATE MEETING
// POST /meetings
// -------------------------------
export async function createMeeting(
  payload: CreateMeetingPayload,
): Promise<Meeting> {
  try {
    const response = await apiClient.post("/meetings", payload);
    return response.data as Meeting;
  } catch (error) {
    console.error("Error creating meeting", error);
    throw error;
  }
}

// -------------------------------
// UPDATE MEETING
// PATCH /meetings/{id}
// -------------------------------
export async function updateMeeting(
  meetingId: string,
  payload: UpdateMeetingPayload,
): Promise<Meeting> {
  try {
    const response = await apiClient.patch(`/meetings/${meetingId}`, payload);
    return response.data as Meeting;
  } catch (error) {
    console.error("Error updating meeting:", error);
    throw error;
  }
}

// -------------------------------
// CANCEL MEETING
// DELETE /meetings/{id}/cancel
// -------------------------------
export async function cancelMeeting(
  meetingId: string,
  reason: string,
): Promise<Meeting> {
  try {
    const payload: CancelMeetingPayload = { reason };
    const response = await apiClient.delete(`/meetings/${meetingId}/cancel`, {
      data: payload,
    });
    return response.data as Meeting;
  } catch (error) {
    console.error("Error cancelling meeting:", error);
    throw error;
  }
}

// -------------------------------
// START MEETING
// POST /meetings/{id}/start
// -------------------------------
export async function startMeeting(meetingId: string): Promise<Meeting> {
  try {
    const response = await apiClient.post(`/meetings/${meetingId}/start`);
    return response.data as Meeting;
  } catch (error) {
    console.error("Error starting meeting:", error);
    throw error;
  }
}

// -------------------------------
// END MEETING
// POST /meetings/{id}/end
// -------------------------------
export async function endMeeting(meetingId: string): Promise<Meeting> {
  try {
    const response = await apiClient.post(`/meetings/${meetingId}/end`);
    return response.data as Meeting;
  } catch (error) {
    console.error("Error ending meeting:", error);
    throw error;
  }
}

// -------------------------------
// GET MEETING
// GET /meetings/{id}
// -------------------------------
export async function getMeeting(meetingId: string): Promise<Meeting> {
  try {
    const response = await apiClient.get(`/meetings/${meetingId}`);
    return response.data as Meeting;
  } catch (error) {
    console.error("Error fetching meeting:", error);
    throw error;
  }
}

// -------------------------------
// GET USER MEETINGS (Paginated)
// GET /meetings/user
// -------------------------------
export const fetchUserMeetings = async (
  type: "TODAY" | "UPCOMING" | "PAST",
  params: {
    page?: number;
    size?: number;
    search?: string;
  },
) => {
  try {
    const response = await apiClient.get("/meetings/user", {
      params: {
        type,
        page: params.page,
        size: params.size,
        search: params.search,
      },
    });

    return response.data?.data; // assuming ResponseDTO wrapper
  } catch (error) {
    console.error("Error fetching user meetings", error);
    throw error;
  }
};

// -------------------------------
// FETCH PARTICIPANTS
// GET /users/search?query={searchQuery}
// -------------------------------
export async function fetchParticipants(
  searchQuery: string,
  signal?: AbortSignal,
): Promise<Participant[]> {
  try {
    const response = await apiClient.get("/users/search", {
      params: { query: searchQuery },
      signal,
    });

    return response.data?.data || [];
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ERR_CANCELED" || error.name === "CanceledError") {
        return [];
      }
    }

    console.error("Error fetching participants", error);
    throw error;
  }
}

// -------------------------------
// LocalStorage Helpers (Client-side only)
// -------------------------------
export function getStoredHostId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("userId");
}

export function setStoredHostId(hostId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("userId", hostId);
}

export async function generateLobbyToken(
  roomCode?: string | null,
  participantId?: string | null,
): Promise<string | undefined> {
  try {
    const req = {
      roomCode,
      participantId,
    };
    const { data } = await apiClient.post<ApiResponse<string>>(
      "/meetings/lobby",
      req,
    );
    return data.data;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return undefined;
  }
}

export async function getMeetingForLobbyPage(
  token: string,
): Promise<LobbyRoomResponse | undefined | string> {
  try {
    const { data } = await apiClient.get<ApiResponse<LobbyRoomResponse>>(
      `/meetings/lobby?token=${token}`,
    );
    return data.data;
  } catch (err) {
    if (err instanceof AppException) {
      if (err.responseCode === 400) {
        return "invalid_token";
      } else if (err.responseCode === 404) {
        return "not_found";
      }
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return undefined;
  }
}

export async function getMeetingForInvitePage(
  roomCode?: string | null,
  token?: string | null,
): Promise<MeetingRoomResponse | undefined> {
  try {
    const params = new URLSearchParams();

    if (roomCode) {
      params.set("roomCode", roomCode);
    }

    if (token) {
      params.set("token", token);
    }
    const query = params.toString();
    const url = `/meetings/invite?${query}`;

    const { data } = await apiClient.get<ApiResponse<MeetingRoomResponse>>(url);
    return data.data;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return undefined;
  }
}

export async function getParticipantsInfoForMeetingLobby(
  meetingId: string,
): Promise<ParticipantLobbyInfo[]> {
  try {
    const { data } = await apiClient.get<ApiResponse<ParticipantLobbyInfo[]>>(
      `/meetings/${meetingId}/participants/lobby/info`,
    );
    return data.data || [];
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return [];
  }
}

export async function createReferenceMeeting(
  values: ReferenceMeetingRequest,
): Promise<boolean> {
  try {
    await apiClient.post<ApiResponse<string>>(`/meetings/reference`, values);
    toast.success("Meeting scheduled successfully", {
      description: "Your meeting has been created.",
    });
    return true;
  } catch (err) {
    if (err instanceof AppException) {
      toast.error(err.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return false;
  }
}


// -------------------------------
// Participant attendance response (in-app)
// -------------------------------

export async function acceptMeetingInvitation(meetingId: string, participantId: string) {
  try {
    const res = await apiClient.post(`/meetings/${meetingId}/participants/${participantId}/accept`);
    return res.data?.data;
  } catch (error: unknown) {
    console.error("Error accepting invitation", error);
    throw error;
  }
}

export async function tentativeMeetingInvitation(meetingId: string, participantId: string) {
  try {
    const res = await apiClient.post(`/meetings/${meetingId}/participants/${participantId}/tentative`);
    return res.data?.data;
  } catch (error: unknown) {
    console.error("Error marking tentative", error);
    throw error;
  }
}

export async function declineMeetingInvitation(meetingId: string, participantId: string, reason?: string) {
  try {
    const res = await apiClient.post(`/meetings/${meetingId}/participants/${participantId}/decline`, {
      reason: reason?.trim() || null,
    });
    return res.data?.data;
  } catch (error: unknown) {
    console.error("Error declining invitation", error);
    throw error;
  }
}


export async function fetchMeetingsInRange(params: {
  start: string; // ISO
  end: string;   // ISO
  timezone?: string;
  userId: string;
}): Promise<Meeting[]> {
  // GET /meetings/range?start=...&end=...&timezone=...
  const res = await apiClient.get(`/meetings/user/${params.userId}/range`, { params });
  return res.data?.data ?? res.data ?? [];
}

/**
 * TEMP fallback if backend range endpoint isn't ready:
 * pulls UPCOMING pages and filters client-side.
 * Not great for large accounts; use only temporarily.
 */
export async function fetchMeetingsInRangeFallback(params: {
  start: Date;
  end: Date;
  maxPages?: number;
  size?: number;
}): Promise<Meeting[]> {
  const { fetchUserMeetings } = await import("@/services/meeting.service"); // avoid circular
  const maxPages = params.maxPages ?? 5;
  const size = params.size ?? 50;

  const all: Meeting[] = [];
  for (let page = 0; page < maxPages; page++) {
    const data = await fetchUserMeetings("UPCOMING", { page, size });
    const items: Meeting[] = data?.content ?? [];
    all.push(...items);
    if (data?.last === true) break;
  }

  const startMs = params.start.getTime();
  const endMs = params.end.getTime();

  return all.filter((m) => {
    const s = m.scheduledStartTime ? new Date(m.scheduledStartTime).getTime() : 0;
    return s >= startMs && s <= endMs;
  });
}

export async function markMeetingNoShow(
  meetingId: string,
  payload: { reasonCode: string; reasonText: string }
) {
  const res = await apiClient.post(`/meetings/${meetingId}/no-show`, payload);
  return res.data?.data;
}