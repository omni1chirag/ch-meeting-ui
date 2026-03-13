"use client";

import { getSessionUser } from "@/app/actions/auth-actions";
import { getMeetingForInvitePage } from "@/services/meeting.service";
import {
  JoinIntent,
  MeetingRoomResponse,
  MeetingValidityStatus,
} from "@/types/meeting";
import { SessionUser } from "@/types/user";
import { useEffect, useState } from "react";
import {
  INVITE_POLICY_MAP,
  InviteMode,
  SessionState,
} from "../_type/invite.types";
import { readJoinIntent } from "@/app/actions/meeting-actions";

export function useInviteData() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meeting, setMeeting] = useState<MeetingRoomResponse>();
  const [intent, setIntent] = useState<JoinIntent | null>(null);

  const [meetingStatus, setMeetingStatus] = useState<MeetingValidityStatus>({
    type: "loading",
  });

  useEffect(() => {
    setIntent(readJoinIntent());
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("roomCode");
    const token = params.get("token");

    if (!code?.trim() && !token?.trim()) {
      setError("Invalid Link");
      setLoading(false);
      return;
    }

    setRoomCode(code?.trim() ?? null);
    setToken(token?.trim() ?? null);
  }, []);

  useEffect(() => {
    if (!roomCode && !token) return;

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        const [meetingRes, sessionRes] = await Promise.all([
          getMeetingForInvitePage(roomCode, token),
          getSessionUser(),
        ]);

        if (!cancelled) {
          setMeeting(meetingRes);
          setRoomCode(meetingRes?.roomCode || roomCode);
          setParticipantId(
            meetingRes?.participantDetails?.participantId || null,
          );
          setMeetingStatus(resolveMeetingStatus(meetingRes));
          setUser(sessionRes);
        }
      } catch {
        setMeetingStatus({ type: "error", message: "Unable to load meeting" });

        if (!cancelled) setError("Failed to load meeting details");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [roomCode, token]);

  const participantUserId = meeting?.participantDetails?.userId ?? null;

  const inviteMode: InviteMode = participantUserId
    ? InviteMode.STRICT
    : InviteMode.OPEN;

  const sessionState: SessionState = !user
    ? SessionState.NONE
    : participantUserId === user.userId
      ? SessionState.SAME
      : SessionState.DIFFERENT;

  const ui = INVITE_POLICY_MAP[inviteMode][sessionState];
  const showSessionMismatch =
    meetingStatus.type === "active" &&
    intent?.source === "INVITE_LOGIN" &&
    intent.autoJoin === true &&
    ui.error === "SESSION_MISMATCH";

  const shouldAutoJoin =
    meetingStatus.type === "active" &&
    inviteMode === InviteMode.STRICT &&
    sessionState === SessionState.SAME;

  return {
    roomCode,
    participantId,
    meetingStatus,
    user,
    setUser,
    token,
    loading,
    error,
    inviteMode,
    sessionState,
    ui,
    intent,
    showSessionMismatch,
    meeting,
    shouldAutoJoin,
  };
}

function resolveMeetingStatus(
  meeting: MeetingRoomResponse | undefined,
): MeetingValidityStatus {
  if (!meeting) {
    return { type: "not_found" };
  }
  const meetingStatus = meeting.status;
  const isHostParticipant = meeting?.participantDetails?.isHost;

  if (meetingStatus === "COMPLETED") {
    return { type: "ended", endedAt: meeting.scheduledEndTime };
  }

  if (meetingStatus === "CANCELLED") {
    return { type: "cancelled", reason: meeting.cancellationReason };
  }
  if (isHostParticipant) {
    return { type: "active", meeting };
  }

  if (meetingStatus === "SCHEDULED") {
    return { type: "not_started", startsAt: meeting.scheduledStartTime };
  }

  return { type: "active", meeting };
}
