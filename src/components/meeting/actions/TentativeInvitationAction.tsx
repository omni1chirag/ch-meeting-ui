"use client";

import { useMemo, useState } from "react";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tentativeMeetingInvitation } from "@/services/meeting.service";
import { toast } from "sonner";
import { ActionProps } from "./types";
import { MeetingParticipant } from "@/types/meeting";

export function TentativeInvitationAction({ meeting, refresh, userId }: ActionProps) {
  const [loading, setLoading] = useState(false);

  const participantId = useMemo(() => {
    const p = meeting.participants.find((x: MeetingParticipant) => x.userId === userId);
    return p?.participantId ?? "";
  }, [meeting.participants, userId]);

  const handleTentative = async () => {
    if (!participantId) return toast.error("Participant not found for this meeting");

    try {
      setLoading(true);
      await tentativeMeetingInvitation(meeting.meetingId, participantId);
      toast.success("Response recorded: Maybe (Tentative)");
      refresh?.();
    } catch (e) {
      console.error(e);
      toast.error("Failed to record response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="icon" variant="outline" disabled={loading} onClick={handleTentative}>
      <HelpCircle className="h-4 w-4" />
    </Button>
  );
}
