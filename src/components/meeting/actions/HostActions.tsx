"use client";

import { CancelMeetingAction } from "./CancelMeetingAction";
import { EditMeetingAction } from "./EditMeetingAction";
import { StartMeetingAction } from "./StartMeetingAction";
import { NoShowAction } from "./NoShowAction";
import { ActionProps } from "./types";

export function HostActions({ meeting, refresh, userId }: ActionProps) {
  const status = meeting.status?.value;
  const isHost = meeting.hostId === userId;

  if (!isHost) return null;
  if (status === "COMPLETED") return null;

  return (
    <>
      {(status === "SCHEDULED" || status === "RESCHEDULED") && (
        <>
          <EditMeetingAction meeting={meeting} />
          <CancelMeetingAction meeting={meeting} refresh={refresh} />
          <NoShowAction meeting={meeting} refresh={refresh} />
        </>
      )}

      {(status === "SCHEDULED" || status === "IN_PROGRESS") && (
        <StartMeetingAction meeting={meeting} />
      )}
    </>
  );
}
