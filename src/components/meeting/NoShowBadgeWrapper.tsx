import { ReactNode, useMemo } from "react";
import { Meeting } from "@/types/meeting";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DateUtils } from "@/lib/utils/date-utils";
import { NoShowReasonCode } from "./actions/types";

type Props = {
    meeting: Meeting;
    children: ReactNode;
    userTimezone?: string;
};

export function NoShowBadgeWrapper({ meeting, children, userTimezone }: Props) {
    if (meeting.status?.value !== "NO_SHOW") {
        return <>{children}</>;
    }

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

    const markedByLabel = meeting.noShowMarkedByType === "SYSTEM"
        ? "System"
        : (meeting.noShowMarkedBy || "System");

    return (
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    <span className="inline-flex cursor-help">{children}</span>
                </TooltipTrigger>
                <TooltipContent align="start" className="space-y-1 text-sm p-3">
                    <div>
                        <span className="font-semibold">No-Show Status:</span> YES (Meeting)
                    </div>
                    {meeting.noShowReasonText && (
                        <div>
                            <span className="font-semibold">Reason:</span> {reasonLabel[meeting.noShowReasonCode as NoShowReasonCode]} - {meeting.noShowReasonText}
                        </div>
                    )}
                    {markedByLabel && (
                        <div>
                            <span className="font-semibold">Marked By:</span> {markedByLabel}
                        </div>
                    )}
                    {meeting.noShowMarkedAt && (
                        <div>
                            <span className="font-semibold">Marked At:</span>{" "}
                            {DateUtils.formatTime(meeting.noShowMarkedAt, userTimezone)}
                        </div>
                    )}
                    {meeting.gracePeriodUsedMin !== undefined && meeting.gracePeriodUsedMin !== null && (
                        <div>
                            <span className="font-semibold">Grace Period Used:</span> {meeting.gracePeriodUsedMin} min
                        </div>
                    )}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
