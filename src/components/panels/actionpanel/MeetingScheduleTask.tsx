import { useUser } from "@/components/context/user-context";
import { CommonSelect } from "@/components/fields/common-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { DateTimePicker } from "@/components/ui/datetime-picker";
import { cn } from "@/lib/utils";
import { fetchParticipantBasicInfos } from "@/services/action-panel.service";
import { createReferenceMeeting } from "@/services/meeting.service";
import {
  ParticipantBasicInfoResponse,
  ReferenceMeetingRequest,
} from "@/types/meeting";
import { fromZonedTime } from "date-fns-tz";
import { Calendar, Clock, Users } from "lucide-react";
import { useEffect, useState } from "react";

type MeetingScheduleActionProps = {
  data: Record<string, unknown>;
  meetingId: string;
  participantId: string;
  triggerTime?: Date;
  onSuccess: () => void;
};

export default function MeetingScheduleAction({
  data,
  meetingId,
  triggerTime = new Date(),
  participantId,
  onSuccess,
}: MeetingScheduleActionProps) {
  const [errors, setErrors] = useState<{
    dateTime?: string;
    participants?: string;
  }>({});

  const [duration, setDuration] = useState<number>(15);
  const [scheduledDateTime, setScheduledDateTime] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [timeLabel, setTimeLabel] = useState("Just now");
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("Book Meeting");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [tempDescription, setTempDescription] = useState(description);

  const { user } = useUser();
  const userTimezone = user?.preference?.timezone || "UTC";

  const [participants, setParticipants] = useState<
    ParticipantBasicInfoResponse[]
  >([]);
  const durationOptions = [
    { label: "15 minutes", minutes: 15 },
    { label: "30 minutes", minutes: 30 },
    { label: "45 minutes", minutes: 45 },
    { label: "1 hour", minutes: 60 },
    { label: "1 hr 30 min", minutes: 90 },
    { label: "2 hours", minutes: 120 },
  ];

  useEffect(() => {
    const toUTCDateTimeInput = (
      dateStr?: string,
      fallback: Date = new Date()
    ): string => {
      if (!dateStr) {
        return fallback.toISOString();
      }

      const match = /^(\d{4})-(\d{2})-(\d{2})\s(\d{2}):(\d{2})$/.exec(dateStr);
      if (!match) {
        return fallback.toISOString();
      }

      const [, yyyy, mm, dd, hh, min] = match;

      // Create date in USER TIMEZONE
      const local = new Date(
        Number(yyyy),
        Number(mm) - 1,
        Number(dd),
        Number(hh),
        Number(min),
        0,
        0
      );

      // Convert from user timezone → UTC ISO
      const utcDate = fromZonedTime(local, userTimezone);

      return utcDate.toISOString();
    };

    setScheduledDateTime(toUTCDateTimeInput(data?.datetime as string));

    const nextDescription = (data.description as string) ?? "";
    setDescription(nextDescription);
    setTempDescription(nextDescription);

    const nextTitle = (data.title as string) ?? "Book Meeting";
    setTitle(nextTitle);
    setTempTitle(nextTitle);
  }, [data]);

  function validate(): boolean {
    const nextErrors: typeof errors = {};

    const selectedDate = new Date(scheduledDateTime);
    const now = new Date();

    if (isNaN(selectedDate.getTime())) {
      nextErrors.dateTime = "Invalid date & time";
    } else if (selectedDate.getTime() < now.getTime() - 60_000) {
      nextErrors.dateTime = "Date & time cannot be in the past";
    }

    if (selectedIds.size < 1) {
      nextErrors.participants = "Select at least one participant";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  useEffect(() => {
    const updateTimeLabel = async () => {
      const now = new Date();

      const diffMs = triggerTime.getTime() - now.getTime();
      const diffMin = Math.round(diffMs / 60000);

      if (Math.abs(diffMin) < 1) {
        setTimeLabel("Just now");
      } else if (diffMin > 0) {
        setTimeLabel(`In ${diffMin}m`);
      } else {
        setTimeLabel(`${Math.abs(diffMin)}m ago`);
      }
    };
    updateTimeLabel();
    const interval = setInterval(updateTimeLabel, 60_000);

    return () => clearInterval(interval);
  }, [triggerTime]);

  useEffect(() => {
    const updateParticipantSelection = async () => {
      if (participants.length) {
        setSelectedIds(new Set(participants.map((p) => p.participantId)));
      }
    };
    updateParticipantSelection();
  }, [participants]);

  useEffect(() => {
    const loadParticipants = async () => {
      const data = await fetchParticipantBasicInfos(meetingId);
      setParticipants(data);
    };
    loadParticipants();
  }, [meetingId]);

  const toggleParticipant = (id: string) => {
    setSelectedIds((prev) => {
      if (id == participantId) {
        return prev;
      }
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  async function onBook(): Promise<void> {
    if (!validate()) return;

    const json: ReferenceMeetingRequest = {
      meetingId,
      subject: title,
      description,
      timezone: userTimezone,
      duration,
      scheduledStartTime: scheduledDateTime,
      participantIds: [...selectedIds],
    };
    const success = await createReferenceMeeting(json);
    if (success) {
      onSuccess();
    }
  }

  return (
    <div className="animate-in slide-in-from-right-2 fade-in duration-300">
      <Card className="p-3 border-border space-y-4 gap-1">
        <CardHeader className="px-1 mb-0! border-b-2">
          <div className="flex justify-between items-center">
            {isEditingTitle ? (
              <input
                autoFocus
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                onBlur={() => {
                  const finalValue = tempTitle.trim() || "Book Meeting";
                  setTitle(finalValue);
                  setTempTitle(finalValue);
                  setIsEditingTitle(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const finalValue = tempTitle.trim() || "Book Meeting";
                    setTitle(finalValue);
                    setTempTitle(finalValue);
                    setIsEditingTitle(false);
                  }

                  if (e.key === "Escape") {
                    setTempTitle(title); // revert
                    setIsEditingTitle(false);
                  }
                }}
                className="text-[14px] font-medium bg-transparent outline-none border-b border-border focus:border-primary w-full max-w-[220px]"
              />
            ) : (
              <span
                className="text-[14px] font-medium cursor-pointer hover:opacity-80"
                onClick={() => setIsEditingTitle(true)}
                title="Click to edit"
              >
                {title}
              </span>
            )}

            <Badge
              variant="outline"
              className="text-muted-foreground text-[10px]"
            >
              {timeLabel}
            </Badge>
          </div>
        </CardHeader>
        <div className="px-1">
          {isEditingDescription ? (
            <textarea
              autoFocus
              value={tempDescription}
              onChange={(e) => setTempDescription(e.target.value)}
              onBlur={() => {
                const finalValue = tempDescription.trim();
                setDescription(finalValue);
                setTempDescription(finalValue);
                setIsEditingDescription(false);
              }}
              onKeyDown={(e) => {
                // Enter saves (but Shift+Enter allows newline)
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  const finalValue = tempDescription.trim();
                  setDescription(finalValue);
                  setTempDescription(finalValue);
                  setIsEditingDescription(false);
                }

                if (e.key === "Escape") {
                  setTempDescription(description); // revert
                  setIsEditingDescription(false);
                }
              }}
              className="w-full text-xs text-foreground bg-transparent outline-none border border-border rounded-md p-2 focus:border-primary resize-none"
              rows={3}
              placeholder="Add description..."
            />
          ) : (
            <CardDescription
              className="text-xs text-foreground cursor-pointer hover:opacity-80"
              onClick={() => setIsEditingDescription(true)}
              title="Click to edit"
            >
              {description || (
                <span className="text-muted-foreground">Add description...</span>
              )}
            </CardDescription>
          )}
        </div>

        <CardContent className="p-0 space-y-2 px-1">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Date & Time
            </label>
            <DateTimePicker
              timezone={userTimezone}
              value={scheduledDateTime}
              onChange={setScheduledDateTime}
            />
            {errors.dateTime && (
              <p className="text-sm text-red-600">{errors.dateTime}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Duration
            </label>
            <CommonSelect
              placeholder="Select duration"
              value={String(duration)}
              options={durationOptions.map((d) => ({
                label: d.label,
                value: String(d.minutes),
              }))}
              onChange={(value) => {
                const minutes = Number(value);
                setDuration(minutes);
              }}
            />
          </div>
          {participants?.length && (
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground flex items-center gap-1">
                <Users className="w-3 h-3" />
                Participants
              </label>

              <div className="flex flex-wrap gap-2">
                {participants.map((p) => {
                  const selected = selectedIds.has(p.participantId);

                  return (
                    <Badge
                      key={p.participantId}
                      onClick={() => toggleParticipant(p.participantId)}
                      variant={selected ? "default" : "secondary"}
                      className={cn(
                        "text-xs px-2 py-0.5 cursor-pointer select-none transition-all",
                        selected
                          ? "border-accent bg-accent text-accent-foreground shadow-sm"
                          : "border-border opacity-60 hover:opacity-100"
                      )}
                    >
                      {p.participantName}
                    </Badge>
                  );
                })}
              </div>
              {errors.participants && (
                <p className="text-sm text-red-600">{errors.participants}</p>
              )}
            </div>
          )}
        </CardContent>
        <CardAction className="px-1 w-full">
          <Button
            size="sm"
            className="w-full"
            disabled={selectedIds.size === 0}
            onClick={() => onBook()}
          >
            Book Meeting
          </Button>
        </CardAction>
      </Card>
    </div>
  );
}
