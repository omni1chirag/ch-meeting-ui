"use client";

import { AcceptInvitationAction } from "./AcceptInvitationAction";
import { TentativeInvitationAction } from "./TentativeInvitationAction";
import { DeclineInvitationAction } from "./DeclineInvitationAction";
import { JoinMeetingAction } from "./JoinMeetingAction";
import { ActionProps } from "./types";
import { isBeforeStart } from "./utils";
import { MeetingParticipant } from "@/types/meeting";
import { useUser } from "@/components/context/user-context";

export function ParticipantActions({ meeting, userId, refresh }: ActionProps) {
  const participant = meeting.participants.find((p: MeetingParticipant) => p.userId === userId);
  const status = meeting.status?.value;
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;
  const canRespondInApp =
    meeting.hostId !== userId &&
    isBeforeStart(meeting?.scheduledStartTime ?? null, userTimezone) &&
    (status === "SCHEDULED" || status === "RESCHEDULED") &&
    (participant?.status === "INVITED" ||
      participant?.status === "TENTATIVE" ||
      participant === undefined);

  return (
    <>
      {canRespondInApp && (
        <>
          <AcceptInvitationAction meeting={meeting} userId={userId} refresh={refresh} />
          <TentativeInvitationAction meeting={meeting} userId={userId} refresh={refresh} />
          <DeclineInvitationAction meeting={meeting} userId={userId} refresh={refresh} />
        </>
      )}

      {meeting.hostId !== userId && status === "IN_PROGRESS" && <JoinMeetingAction meeting={meeting} />}
    </>
  );
}
