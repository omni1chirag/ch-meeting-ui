"use client";

import { useRouter } from "next/navigation";
import { Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { joinMeeting } from "@/app/actions/meeting-actions";
import { ActionProps } from "./types";

export function JoinMeetingAction({ meeting }: ActionProps) {
  const router = useRouter();

  const handleJoin = () => {
    joinMeeting(
      { participantId: meeting.participantId, roomCode: meeting.roomCode },
      router
    );
  };

  return (
    <Button size="icon" onClick={handleJoin}>
      <Video className="h-4 w-4" />
    </Button>
  );
}
