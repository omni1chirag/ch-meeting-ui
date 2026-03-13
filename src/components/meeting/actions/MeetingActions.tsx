"use client";

import { HostActions } from "./HostActions";
import { ParticipantActions } from "./ParticipantActions";
import { ActionProps } from "./types";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function MeetingActions({ meeting, userId, refresh }: ActionProps) {
  const router = useRouter();
  const isHost = meeting.hostId === userId;

  return (
    <div className="flex gap-2 justify-center">
      {isHost ? (
        <HostActions meeting={meeting} userId={userId} refresh={refresh} />
      ) : (
        <ParticipantActions meeting={meeting} userId={userId} refresh={refresh} />
      )}

      {meeting.status?.value === "COMPLETED" && (
        <Button variant="outline" onClick={() => router.push(`/meetings/analysis/${meeting.meetingId}`)}>
          View →
        </Button>
      )}
    </div>
  );
}
