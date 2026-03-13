"use client";

import { useMemo, useState } from "react";
import { UserX } from "lucide-react";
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { markMeetingNoShow } from "@/services/meeting.service";
import { toast } from "sonner";
import { ActionProps, NoShowReasonCode } from "./types";
import { isAfterStart, withinGrace } from "./utils";
import { useOrganizationPreferences } from "@/hooks/use-organization-preferences";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProfile } from "@/components/context/profile-provider";
import { useUser } from "@/components/context/user-context";

export function NoShowAction({ className, meeting, refresh }: ActionProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reasonCode, setReasonCode] = useState<NoShowReasonCode | "">("");
  const [comment, setComment] = useState("");

  const userProfile = useProfile();
  const { policy } = useOrganizationPreferences();
  const graceMinutes = policy?.graceMinutes ?? 15;
  const { user } = useUser();
  const userTimezone = user?.preference?.timezone;
  const scheduledStartIso = meeting?.scheduledStartTime ?? null;

  const canMarkNoShow = (userProfile?.isSuperAdmin || userProfile?.isOrgAdmin || meeting.hostId === userProfile?.userId)
    && (policy?.allowManualOverrideAfterAutomation)
    && (meeting.status?.value === "SCHEDULED" || meeting.status?.value === "RESCHEDULED")
    && isAfterStart(scheduledStartIso, userTimezone);

  const reasonLabel = useMemo(() => {
    const map: Record<NoShowReasonCode, string> = {
      CLIENT_DID_NOT_JOIN: "Client did not join",
      HOST_UNAVAILABLE: "Host unavailable",
      PARTICIPANT_UNAVAILABLE: "Participant unavailable",
      TECHNICAL_ISSUE: "Technical issue",
      SCHEDULING_ERROR: "Scheduling error",
      INTERNAL_CONFLICT: "Internal conflict",
      OTHER: "Other (requires comment)",
    };
    return map;
  }, []);

  const canSubmit =
    !!reasonCode && (reasonCode !== "OTHER" || comment.trim().length > 0);

  const submit = async () => {
    if (!canSubmit) return;

    try {
      setSubmitting(true);

      await markMeetingNoShow(meeting.meetingId, {
        reasonCode: reasonCode,
        reasonText: comment.trim() || reasonLabel[reasonCode],
      });

      toast.success("Meeting marked as No-Show");
      setOpen(false);
      setReasonCode("");
      setComment("");
      refresh?.();
    } catch (e) {
      console.error(e);
      toast.error("Failed to mark No-Show");
    } finally {
      setSubmitting(false);
    }
  };

  if (!canMarkNoShow) return null;

  const isWithinGrace = withinGrace(scheduledStartIso, graceMinutes, userTimezone);

  return (
    <TooltipProvider>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className={`${className} text-destructive`} disabled={submitting}>
                <UserX className="h-4 w-4 mr-1" />
                No-Show
              </Button>
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent>
            Mark meeting as No-Show {isWithinGrace ? "(within grace window)" : ""}
          </TooltipContent>
        </Tooltip>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark as No-Show?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the meeting as <b>No-Show</b>. A reason is required.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-3 space-y-2">
            <label htmlFor="noshow-reason" className="text-sm font-medium">
              Reason
            </label>

            <Select
              value={reasonCode}
              onValueChange={(val) => setReasonCode(val as NoShowReasonCode)}
            >
              <SelectTrigger id="noshow-reason" className="w-full">
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CLIENT_DID_NOT_JOIN">Client did not join</SelectItem>
                <SelectItem value="HOST_UNAVAILABLE">Host unavailable</SelectItem>
                <SelectItem value="PARTICIPANT_UNAVAILABLE">Participant unavailable</SelectItem>
                <SelectItem value="TECHNICAL_ISSUE">Technical issue</SelectItem>
                <SelectItem value="SCHEDULING_ERROR">Scheduling error</SelectItem>
                <SelectItem value="INTERNAL_CONFLICT">Internal conflict</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>

            <label htmlFor="noshow-comment" className="text-sm font-medium">
              Comment {reasonCode === "OTHER" ? "(required)" : "(optional)"}
            </label>

            <textarea
              id="noshow-comment"
              className="w-full min-h-24 rounded-md border p-3 text-sm"
              value={comment}
              maxLength={500}
              placeholder={reasonCode === "OTHER" ? "Enter details (required)" : "Add optional details"}
              onChange={(e) => setComment(e.target.value)}
            />

            {!canSubmit && (
              <p className="text-xs text-destructive">
                Please select a reason{reasonCode === "OTHER" ? " and add a comment." : "."}
              </p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                submit();
              }}
              disabled={!canSubmit || submitting}
            >
              {submitting ? "Marking..." : "Confirm No-Show"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
