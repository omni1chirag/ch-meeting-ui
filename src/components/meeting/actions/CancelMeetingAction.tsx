"use client";

import { useState } from "react";
import { X } from "lucide-react";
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
import { cancelMeeting } from "@/services/meeting.service";
import { toast } from "sonner";
import { ActionProps } from "./types";

export function CancelMeetingAction({ meeting, refresh }: ActionProps) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);

  const handleCancel = async () => {
    try {
      setLoading(true);
      await cancelMeeting(meeting.meetingId, reason.trim() || "Host cancelled the meeting");
      toast.success("Meeting cancelled");
      setOpen(false);
      setReason("");
      refresh?.();
    } catch (e) {
      console.error(e);
      toast.error("Failed to cancel meeting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-destructive" disabled={loading}>
          <X className="h-4 w-4 mr-1" />
          Cancel
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel meeting?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. All participants will be notified.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <textarea
          className="mt-3 w-full min-h-22.5 rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          placeholder="Reason for cancellation (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>No</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleCancel();
            }}
            disabled={loading}
          >
            {loading ? "Cancelling..." : "Yes, cancel"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
