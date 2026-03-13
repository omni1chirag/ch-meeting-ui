"use client";

import { useMemo, useState } from "react";
import { ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { declineMeetingInvitation } from "@/services/meeting.service";
import { toast } from "sonner";
import { ActionProps } from "./types";
import { MeetingParticipant } from "@/types/meeting";

export function DeclineInvitationAction({ meeting, refresh, userId }: ActionProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [reasonText, setReasonText] = useState("");

  const participantId = useMemo(() => {
    const p = meeting.participants.find((x: MeetingParticipant) => x.userId === userId);
    return p?.participantId ?? "";
  }, [meeting.participants, userId]);

  const handleDecline = async () => {
    if (!participantId) return toast.error("Participant not found for this meeting");

    try {
      setLoading(true);
      await declineMeetingInvitation(meeting.meetingId, participantId, reasonText.trim());
      toast.success("Response recorded: No, I can’t attend");
      setOpen(false);
      setReasonText("");
      refresh?.();
    } catch (e) {
      console.error(e);
      toast.error("Failed to record response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="icon" variant="outline" disabled={loading}>
          <ThumbsDown className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>No, I can’t attend</AlertDialogTitle>
          <AlertDialogDescription>Reason for declining (optional)</AlertDialogDescription>
        </AlertDialogHeader>

        <textarea
          className="w-full min-h-27.5 rounded-md border p-3 text-sm"
          value={reasonText}
          maxLength={500}
          placeholder="Enter reason for not attending"
          onChange={(e) => setReasonText(e.target.value)}
        />

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleDecline();
            }}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
