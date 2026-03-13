"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Meeting } from "@/types/meeting";
import { MeetingActions } from "@/components/meeting/actions/MeetingActions";
import { ParticipantsAvatarStack } from "@/components/meeting/ParticipantsAvatarStack";
import { getStatusBadgeClass } from "@/lib/utils/getStatusBadgeClass";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NoShowBadgeWrapper } from "@/components/meeting/NoShowBadgeWrapper";
import { CalendarClock, AlignLeft, Users, Ban } from "lucide-react";

type Props = {
    readonly open: boolean;
    readonly onOpenChange: (v: boolean) => void;
    readonly meeting: Meeting | null;
    readonly userId: string;
    readonly onChanged: () => void;
};

function formatRange(start: Date | null, end: Date | null) {
    if (!start) return "--";
    const s = start.toLocaleString();
    if (!end) return s;
    return `${s} → ${end.toLocaleString()}`;
}

export function MeetingEventDialog({ open, onOpenChange, meeting, userId, onChanged }: Props) {
    if (!meeting) return null;

    const start = meeting.scheduledStartTime ? new Date(meeting.scheduledStartTime) : null;
    const end = meeting.scheduledEndTime ? new Date(meeting.scheduledEndTime) : null;

    const statusValue = meeting.status?.value ?? "UNKNOWN";
    const isCancelled = statusValue === "CANCELLED";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden">
                <DialogHeader className="p-5 pb-2">
                    <div className="flex items-start justify-between gap-3">
                        <DialogTitle className="min-w-0">
                            <div className="truncate text-base font-semibold">
                                {meeting.subject || "Meeting"}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground truncate">
                                Hosted by {meeting.hostName ?? meeting.hostId ?? "—"}
                            </div>
                        </DialogTitle>
                    </div>

                    {isCancelled ? (
                        <div className="mt-4 rounded-lg border bg-muted/40 p-3 text-sm">
                            <div className="flex items-center gap-2 font-medium">
                                <Ban className="h-4 w-4" />
                                This meeting was cancelled
                            </div>
                            {meeting.cancellationReason ? (
                                <div className="mt-1 text-muted-foreground">
                                    Reason: {meeting.cancellationReason}
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </DialogHeader>

                <Separator />

                <ScrollArea className="max-h-[65vh]">
                    <div className="px-5 space-y-4">
                        <div className="grid gap-3 sm:grid-cols-[3fr_2fr]">
                            <div className="rounded-xl border bg-background p-3">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <CalendarClock className="h-4 w-4" />
                                    Time
                                </div>
                                <div className="mt-1 text-sm font-medium">
                                    {formatRange(start, end)}
                                </div>
                            </div>

                            <div className="rounded-xl border bg-background p-3">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Users className="h-4 w-4" />
                                    Participants
                                </div>
                                <div className="mt-2">
                                    <ParticipantsAvatarStack participants={meeting.participants ?? []} maxVisible={10} />
                                </div>
                            </div>
                        </div>



                        {meeting?.description ? (
                            <div className="rounded-xl border bg-background p-3">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <AlignLeft className="h-4 w-4" />
                                    Description
                                </div>
                                <div className="mt-2 text-sm whitespace-pre-wrap">
                                    {meeting?.description}
                                </div>
                            </div>
                        ) : null}
                    </div>
                </ScrollArea>

                <Separator />

                {/* Action bar (keeps your same action buttons like meeting table) */}
                <div className="p-4 flex items-center justify-between gap-2 bg-background">
                    <NoShowBadgeWrapper meeting={meeting}>
                        <Badge
                            variant="secondary"
                            className={`whitespace-nowrap h-9 rounded-md ${getStatusBadgeClass(statusValue)}`}
                        >
                            {meeting.status?.label ?? statusValue}
                        </Badge>
                    </NoShowBadgeWrapper>
                    <MeetingActions
                        meeting={meeting}
                        userId={userId}
                        refresh={() => {
                            onOpenChange(false);
                            onChanged()
                        }}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
