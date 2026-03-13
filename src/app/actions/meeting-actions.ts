"use client";

import { apiClient } from "@/lib/api-client";
import { AppException } from "@/lib/ApiError";
import {
  generateLobbyToken
} from "@/services/meeting.service";
import { JoinIntent, JoinMeetingRequest } from "@/types/meeting";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

export async function joinMeeting(
  data: JoinMeetingRequest,
  router: ReturnType<typeof useRouter>,
) {
  const token = await generateLobbyToken(data.roomCode, data.participantId);
  if (!token) return;
  router.push(`/lobby/${token}`);
}

export async function getToken(
  data: JoinMeetingRequest,
): Promise<string | null> {
  try {
    const res = await apiClient.post(`/meetings/join`, data);
    return res.data.data;
  } catch (e) {
    if (e instanceof AppException) {
      toast.error(e.message || "Unexpected error occurred");
    } else {
      toast.error("Unexpected error occurred");
    }
    return null;
  }
}

const JOIN_INTENT_KEY = "join_intent";

export function saveJoinIntent(intent: JoinIntent) {
  sessionStorage.setItem(JOIN_INTENT_KEY, JSON.stringify(intent));
}

export function readJoinIntent(): JoinIntent | null {
  const raw = sessionStorage.getItem(JOIN_INTENT_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearJoinIntent() {
  sessionStorage.removeItem(JOIN_INTENT_KEY);
}
