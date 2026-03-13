"use client";

import { useRouter } from "next/navigation";
import { Play, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { joinMeeting } from "@/app/actions/meeting-actions";
import { ActionProps } from "./types";

export function StartMeetingAction({ meeting }: ActionProps) {
  const router = useRouter();

  const handleJoin = () => {
    joinMeeting(
      { participantId: meeting.participantId, roomCode: meeting.roomCode },
      router
    );
  };

  const isInProgress = meeting.status?.value === "IN_PROGRESS";

  return (
    <Button size="icon" onClick={handleJoin}>
      {isInProgress ? <Video className="h-4 w-4" /> : <Play className="h-4 w-4" />}
    </Button>
  );
}
