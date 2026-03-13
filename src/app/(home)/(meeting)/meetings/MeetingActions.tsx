"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Play,
  Video,
  Pencil,
  X,
  Check,
  HelpCircle,
  ThumbsDown,
  UserX,
} from "lucide-react";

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

import {
  cancelMeeting,
  acceptMeetingInvitation,
  declineMeetingInvitation,
  tentativeMeetingInvitation,
  markMeetingNoShow,
} from "@/services/meeting.service";

import { joinMeeting } from "@/app/actions/meeting-actions";
import { Meeting, MeetingParticipant } from "@/types/meeting";
import { toast } from "sonner";
import { useOrganizationPreferences } from "@/hooks/use-organization-preferences";
import { isAfterStart, safeTime } from "@/components/meeting/actions/utils";

type Props = {
  meeting: Meeting;
  userId: string;
  onCancelSuccess: () => void;
};

type NoShowReasonCode =
  | "CLIENT_DID_NOT_JOIN"
  | "HOST_UNAVAILABLE"
  | "PARTICIPANT_UNAVAILABLE"
  | "TECHNICAL_ISSUE"
  | "SCHEDULING_ERROR"
  | "INTERNAL_CONFLICT"
  | "OTHER";

export function MeetingActions({ meeting, userId, onCancelSuccess }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  // Participant response (in-app)
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReasonText, setDeclineReasonText] = useState("");
  const [responding, setResponding] = useState<null | "ACCEPT" | "TENTATIVE" | "DECLINE">(null);

  // No-Show dialog state
  const [noShowOpen, setNoShowOpen] = useState(false);
  const [noShowSubmitting, setNoShowSubmitting] = useState(false);
  const [noShowReasonCode, setNoShowReasonCode] = useState<NoShowReasonCode | "">("");
  const [noShowComment, setNoShowComment] = useState("");

  const participant: MeetingParticipant | undefined =
    meeting.participants.find((p) => p.userId === userId) ?? undefined;

  const scheduledStartIso: string | undefined = meeting?.scheduledStartTime ?? undefined;

  const isBeforeStart = (() => {
    if (!scheduledStartIso) return true;
    const start = new Date(scheduledStartIso).getTime();
    if (Number.isNaN(start)) return true;
    return Date.now() < start;
  })();

  const canRespondInApp =
    meeting.hostId !== userId &&
    isBeforeStart &&
    (meeting.status?.value === "SCHEDULED" || meeting.status?.value === "RESCHEDULED") &&
    (participant?.status === "INVITED" || participant?.status === "TENTATIVE" || participant === undefined);

  const handleCancel = async () => {
    try {
      setLoading(true);
      await cancelMeeting(meeting.meetingId, cancelReason?.trim() || "Host cancelled the meeting");
      toast.success("Meeting cancelled");
      onCancelSuccess();
    } catch (error) {
      console.error("Cancel failed", error);
      toast.error("Failed to cancel meeting");
    } finally {
      setLoading(false);
    }
  };

  const respondAccept = async () => {
    try {
      setResponding("ACCEPT");
      await acceptMeetingInvitation(meeting.meetingId, participant?.participantId ?? "");
      toast.success("Response recorded: Yes, I will attend");
      onCancelSuccess();
    } catch (e) {
      console.error(e);
      toast.error("Failed to record response");
    } finally {
      setResponding(null);
    }
  };

  const respondTentative = async () => {
    try {
      setResponding("TENTATIVE");
      await tentativeMeetingInvitation(meeting.meetingId, participant?.participantId ?? "");
      toast.success("Response recorded: Maybe (Tentative)");
      onCancelSuccess();
    } catch (e) {
      console.error(e);
      toast.error("Failed to record response");
    } finally {
      setResponding(null);
    }
  };

  const respondDecline = async () => {
    try {
      setResponding("DECLINE");
      await declineMeetingInvitation(meeting.meetingId, participant?.participantId ?? "", declineReasonText);
      toast.success("Response recorded: No, I can’t attend");
      setDeclineOpen(false);
      setDeclineReasonText("");
      onCancelSuccess();
    } catch (e) {
      console.error(e);
      toast.error("Failed to record response");
    } finally {
      setResponding(null);
    }
  };

  const joinCall = () => {
    joinMeeting({ participantId: meeting.participantId, roomCode: meeting.roomCode }, router);
  };

  // Grace & No-Show eligibility (UI gate)
  const { policy } = useOrganizationPreferences();
  const graceMinutes = policy?.graceMinutes ?? 15;

  const withinGraceWindow = (() => {
    if (!scheduledStartIso) return false;
    const start = new Date(scheduledStartIso).getTime();
    return Date.now() > start && Date.now() <= start + graceMinutes * 60_000;
  })();

  // Show No-Show button for host when meeting started time has passed and still scheduled.
  // You can tighten it to "withinGraceWindow" if you want only before automation.
  const canMarkNoShow =
    meeting.hostId === userId && (policy?.allowManualOverrideAfterAutomation ||
      (meeting.status?.value === "SCHEDULED" || meeting.status?.value === "RESCHEDULED") && isAfterStart(scheduledStartIso));

  const noShowReasonLabel = useMemo(() => {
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

  const canSubmitNoShow =
    !!noShowReasonCode &&
    (noShowReasonCode !== "OTHER" || (noShowComment.trim().length > 0));

  const submitNoShow = async () => {
    if (!canSubmitNoShow) return;

    try {
      setNoShowSubmitting(true);

      await markMeetingNoShow(meeting.meetingId, {
        reasonCode: noShowReasonCode,
        reasonText: noShowComment.trim() || noShowReasonLabel[noShowReasonCode as NoShowReasonCode],
      });

      toast.success("Meeting marked as No-Show");
      setNoShowOpen(false);
      setNoShowReasonCode("");
      setNoShowComment("");
      onCancelSuccess(); // refresh UI
    } catch (e) {
      console.error(e);
      toast.error("Failed to mark No-Show");
    } finally {
      setNoShowSubmitting(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex gap-2 justify-center">

        {/* HOST ACTIONS */}
        {meeting.hostId === userId && meeting.status?.value !== "COMPLETED" && (
          <>
            {/* Cancel + Edit */}
            {(meeting.status?.value === "SCHEDULED" || meeting.status?.value === "RESCHEDULED") && (
              <AlertDialog>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" onClick={() => router.push(`/meetings/edit/${meeting.meetingId}`)}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit meeting</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" disabled={loading} className="text-destructive">
                        <X className="h-4 w-4" /> Cancel
                      </Button>
                    </AlertDialogTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Cancel meeting</TooltipContent>
                </Tooltip>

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
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                  />

                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>No</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancel} disabled={loading}>
                      {loading ? "Cancelling..." : "Yes, cancel"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* ✅ NEW: No-Show Action */}
            {canMarkNoShow && meeting.status?.value === "SCHEDULED" && (
              <AlertDialog open={noShowOpen} onOpenChange={setNoShowOpen}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="text-destructive"
                        disabled={noShowSubmitting}
                      >
                        <UserX className="h-4 w-4" />
                        No-Show
                      </Button>
                    </AlertDialogTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    Mark meeting as No-Show {withinGraceWindow ? "(within grace window)" : ""}
                  </TooltipContent>
                </Tooltip>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Mark as No-Show?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will mark the meeting as <b>No-Show</b>. A reason is required.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  {/* Reason select */}
                  <div className="mt-3 space-y-2">
                    <label htmlFor="noshow-reason" className="text-sm font-medium">Reason</label>
                    <select
                      id="noshow-reason"
                      className="w-full rounded-md border px-3 py-2 text-sm"
                      value={noShowReasonCode}
                      onChange={(e) => setNoShowReasonCode(e.target.value as any)}
                    >
                      <option value="">Select reason</option>
                      <option value="CLIENT_DID_NOT_JOIN">Client did not join</option>
                      <option value="HOST_UNAVAILABLE">Host unavailable</option>
                      <option value="PARTICIPANT_UNAVAILABLE">Participant unavailable</option>
                      <option value="TECHNICAL_ISSUE">Technical issue</option>
                      <option value="SCHEDULING_ERROR">Scheduling error</option>
                      <option value="INTERNAL_CONFLICT">Internal conflict</option>
                      <option value="OTHER">Other</option>
                    </select>

                    <label htmlFor="noshow-comment" className="text-sm font-medium">
                      Comment {noShowReasonCode === "OTHER" ? "(required)" : "(optional)"}
                    </label>
                    <textarea
                      id="noshow-comment"
                      className="w-full min-h-24 rounded-md border p-3 text-sm"
                      value={noShowComment}
                      maxLength={500}
                      placeholder={noShowReasonCode === "OTHER" ? "Enter details (required)" : "Add optional details"}
                      onChange={(e) => setNoShowComment(e.target.value)}
                    />

                    {!canSubmitNoShow && (
                      <p className="text-xs text-destructive">
                        Please select a reason{noShowReasonCode === "OTHER" ? " and add a comment." : "."}
                      </p>
                    )}
                  </div>

                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={noShowSubmitting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => {
                        e.preventDefault();
                        submitNoShow();
                      }}
                      disabled={!canSubmitNoShow || noShowSubmitting}
                    >
                      {noShowSubmitting ? "Marking..." : "Confirm No-Show"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* Start / Rejoin */}
            {(meeting.status?.value === "SCHEDULED" || meeting.status?.value === "IN_PROGRESS") && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon" onClick={joinCall}>
                    {meeting.status?.value === "IN_PROGRESS" ? (
                      <Video className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {meeting.status?.value === "IN_PROGRESS" ? "Rejoin meeting" : "Start meeting"}
                </TooltipContent>
              </Tooltip>
            )}
          </>
        )}

        {/* ATTENDANCE CONFIRMATION (in-app) */}
        {canRespondInApp && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="outline" onClick={respondAccept} disabled={responding !== null}>
                  <Check className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Yes, I will attend</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="outline" onClick={respondTentative} disabled={responding !== null}>
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Maybe (Tentative)</TooltipContent>
            </Tooltip>

            <AlertDialog open={declineOpen} onOpenChange={setDeclineOpen}>
              <AlertDialogTrigger asChild>
                <Button size="icon" variant="outline" disabled={responding !== null}>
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
                  value={declineReasonText}
                  maxLength={500}
                  placeholder="Enter reason for not attending"
                  onChange={(e) => setDeclineReasonText(e.target.value)}
                />

                <AlertDialogFooter>
                  <AlertDialogCancel disabled={responding !== null}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(e) => {
                      e.preventDefault();
                      respondDecline();
                    }}
                    disabled={responding !== null}
                  >
                    Submit
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}

        {/* PARTICIPANT JOIN */}
        {meeting.hostId !== userId && meeting.status?.value === "IN_PROGRESS" && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon" onClick={joinCall}>
                <Video className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Join meeting</TooltipContent>
          </Tooltip>
        )}

        {/* ANALYSIS */}
        {meeting.status?.value === "COMPLETED" && (
          <Button variant="outline" onClick={() => router.push(`/meetings/analysis/${meeting.meetingId}`)}>
            View →
          </Button>
        )}
      </div>
    </TooltipProvider>
  );
}
