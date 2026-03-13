// MeetingCalendar.tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState, useCallback } from "react";
import type { EventClickArg, DateSelectArg, DatesSetArg, EventContentArg } from "@fullcalendar/core";
import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import rrulePlugin from "@fullcalendar/rrule";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/components/context/user-context";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import type { Meeting } from "@/types/meeting";
import { MeetingEventDialog } from "@/components/meeting/MeetingEventDialog";
import { fetchMeetingsInRange } from "@/services/meeting.service";

import { Video, RefreshCcw, Ban } from "lucide-react";

const FullCalendar = dynamic(() => import("@fullcalendar/react"), { ssr: false });

type CalendarView = "timeGridDay" | "timeGridWeek" | "dayGridMonth";

function getMeetingColors(status?: string) {
    switch (status) {
        case "SCHEDULED":
            return { bg: "#2563EB", border: "#2563eb", text: "#ffffff" };
        case "RESCHEDULED":
            return { bg: "#7C3AED", border: "#7C3AED", text: "#ffffff" };
        case "IN_PROGRESS":
            return { bg: "#D97706", border: "#D97706", text: "#0f172a" };
        case "COMPLETED":
            return { bg: "#16A34A", border: "#16A34A", text: "#0f172a" };
        case "CANCELLED":
            return { bg: "#DC2626", border: "#DC2626", text: "#ffffff" };
        case "ON_HOLD":
            return { bg: "#EA580C", border: "#EA580C", text: "#0f172a" };
        default:
            return { bg: "#3b82f6", border: "#2563eb", text: "#0f172a" };
    }
}

function meetingToEventInput(m: Meeting, userId: string) {
    const meetingStatus = (m as any)?.status?.value;
    const colors = getMeetingColors(meetingStatus);
    const participant = m.participants?.find((p) => p.userId === userId);

    const rrule = (m as any)?.meetingDetails?.recurrence?.rrule as string | undefined;
    const durationMinutes =
        m.scheduledStartTime && m.scheduledEndTime
            ? Math.max(
                1,
                Math.round(
                    (new Date(m.scheduledEndTime).getTime() - new Date(m.scheduledStartTime).getTime()) / 60000
                )
            )
            : 15;

    const base = {
        id: m.meetingId,
        title: m.subject || "Meeting",
        start: m.scheduledStartTime ?? undefined,
        end: m.scheduledEndTime ?? undefined,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        textColor: colors.text,
        extendedProps: {
            meeting: m,
            participantStatus: participant?.status ?? null,
        },
    };

    if (rrule && m.scheduledStartTime) {
        return {
            ...base,
            rruleString: rrule,
            duration: { minutes: durationMinutes },
            start: undefined,
            end: undefined,
        } as any;
    }

    return base;
}

function eventClassNames(args: any) {
    const m: Meeting | undefined = args?.event?.extendedProps?.meeting;
    const participantStatus: string | null = args?.event?.extendedProps?.participantStatus ?? null;
    const meetingStatus = m?.status?.value ?? "UNKNOWN";

    const byMeetingStatus: Record<string, string> = {
        SCHEDULED: "bg-blue-500/15 border border-blue-500/30 text-blue-900 dark:text-blue-100",
        RESCHEDULED: "bg-indigo-500/15 border border-indigo-500/30 text-indigo-900 dark:text-indigo-100",
        IN_PROGRESS: "bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 dark:text-emerald-100",
        COMPLETED: "bg-slate-500/15 border border-slate-500/30 text-slate-900 dark:text-slate-100",
        CANCELLED: "bg-muted border border-border text-muted-foreground", // ✅ “cancelled bar” look
    };

    const byParticipantStatus: Record<string, string> = {
        INVITED: "ring-1 ring-amber-500/40",
        ACCEPTED: "ring-1 ring-emerald-500/40",
        TENTATIVE: "ring-1 ring-yellow-500/40",
        DECLINED: "ring-1 ring-rose-500/40",
        JOINED: "ring-1 ring-emerald-500/60",
        LEFT: "ring-1 ring-slate-500/40",
    };

    return [
        "rounded-md px-2 py-1 text-xs overflow-hidden",
        "cursor-pointer select-none",
        "flex items-center",
        byMeetingStatus[meetingStatus] ?? "bg-muted border border-border",
        participantStatus ? (byParticipantStatus[participantStatus] ?? "") : "",
    ];
}

export function renderEventContentOneLine(arg: EventContentArg) {
    const m: Meeting | undefined = (arg.event.extendedProps as any)?.meeting;
    const status = m?.status?.value;
    const isCancelled = status === "CANCELLED";

    const subject = m?.subject || arg.event.title || "Meeting";
    const host = m?.hostName || "";

    // optional: show time prefix inside event
    const timePrefix = arg.timeText ? `${arg.timeText} • ` : "";

    return (
        <div className="fcx-line w-full h-full min-w-0 flex items-center gap-2">
            <span className="fcx-line-icon shrink-0 opacity-90">
                {isCancelled ? (
                    <Ban className="h-3.5 w-3.5" />
                ) : (
                    <Video className="h-3.5 w-3.5" />
                )}
            </span>

            <span className="fcx-line-text min-w-0 flex-1 truncate font-medium leading-4">
                {timePrefix}{isCancelled ? `Canceled: ${subject}` : subject}
                {host ? <span className="opacity-100">{" — "}{host}</span> : null}
            </span>
        </div>
    );
}

export function MeetingCalendar() {
    const router = useRouter();
    const { user } = useUser();

    const calendarRef = useRef<any>(null);
    const [view, setView] = useState<CalendarView>("timeGridDay");

    const [range, setRange] = useState<{ start: Date; end: Date }>(() => {
        const now = new Date();
        const start = new Date(now);
        start.setDate(now.getDate() - 7);
        const end = new Date(now);
        end.setDate(now.getDate() + 21);
        return { start, end };
    });

    const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const { data: meetings, refetch } = useQuery({
        queryKey: ["meetings-calendar", range.start.toISOString(), range.end.toISOString()],
        queryFn: async () => {
            try {
                return await fetchMeetingsInRange({
                    start: range.start.toISOString(),
                    end: range.end.toISOString(),
                    timezone,
                    userId: user?.userId ?? "",
                });
            } catch (e) {
                console.error(e);
                toast.error("Failed to load meetings for calendar");
                return [] as Meeting[];
            }
        },
        refetchInterval: 5000,
    });

    const events = useMemo(() => {
        const uid = user?.userId ?? "";
        return (meetings ?? []).map((m) => meetingToEventInput(m, uid));
    }, [meetings, user?.userId]);

    const onDatesSet = useCallback((arg: DatesSetArg) => {
        setRange({ start: arg.start, end: arg.end });
    }, []);

    const onSelect = useCallback(
        (arg: DateSelectArg) => {
            const start = arg.start.toISOString();
            const end = arg.end.toISOString();
            router.push(`/meetings/schedule?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&redirectedFrom=calendar`);
        },
        [router]
    );

    const onEventClick = useCallback((arg: EventClickArg) => {
        const m: Meeting | undefined = (arg.event.extendedProps as any)?.meeting;
        if (!m) return;
        setSelectedMeeting(m);
        setDialogOpen(true);
    }, []);

    return (
        <Card className="w-full">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <CardTitle className="text-lg">Meetings Calendar</CardTitle>

                <div className="flex gap-2">
                    <button
                        className={`px-3 py-2 text-sm rounded-md border ${view === "timeGridDay" ? "bg-muted" : ""}`}
                        onClick={() => {
                            setView("timeGridDay");
                            calendarRef.current?.getApi()?.changeView("timeGridDay");
                        }}
                    >
                        Day
                    </button>
                    <button
                        className={`px-3 py-2 text-sm rounded-md border ${view === "timeGridWeek" ? "bg-muted" : ""}`}
                        onClick={() => {
                            setView("timeGridWeek");
                            calendarRef.current?.getApi()?.changeView("timeGridWeek");
                        }}
                    >
                        Week
                    </button>
                    <button
                        className={`px-3 py-2 text-sm rounded-md border ${view === "dayGridMonth" ? "bg-muted" : ""}`}
                        onClick={() => {
                            setView("dayGridMonth");
                            calendarRef.current?.getApi()?.changeView("dayGridMonth");
                        }}
                    >
                        Month
                    </button>
                </div>
            </CardHeader>

            <CardContent className="p-2 md:p-4">
                <div className="rounded-xl border p-2 bg-background">
                    <FullCalendar
                        ref={calendarRef}
                        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, rrulePlugin]}
                        initialView={view}
                        headerToolbar={{ left: "prev,next today", center: "title", right: "" }}
                        height="auto"
                        nowIndicator
                        selectable
                        selectMirror
                        select={onSelect}
                        datesSet={onDatesSet}
                        eventClick={onEventClick}
                        events={events as any}
                        eventClassNames={eventClassNames as any}
                        eventContent={renderEventContentOneLine}
                        dayMaxEvents
                        slotMinTime="06:00:00"
                        slotMaxTime="24:00:00"
                        selectLongPressDelay={150}
                        eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: true }}
                    />
                </div>

                <MeetingEventDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    meeting={selectedMeeting}
                    userId={user?.userId ?? ""}
                    onChanged={() => refetch()}
                />
            </CardContent>
        </Card>
    );
}
