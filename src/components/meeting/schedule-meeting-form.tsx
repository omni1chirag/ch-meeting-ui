"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ParticipantsSelect } from "@/components/ui/participants-select";
import { DateTimeWithDuration } from "@/components/ui/datetime-picker";
import { useParticipants } from "@/hooks/use-participants";
import { createMeeting, getStoredHostId } from "@/services/meeting.service";
import {
  meetingFormSchema,
  type MeetingFormData,
} from "@/lib/validations/meeting";
import type { AxiosError } from "axios";
import { useUser } from "../context/user-context";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { TimezoneSelector } from "../shared/TimezoneSelect";
import { CommonSelect } from "../fields/common-select";
import { useSearchParams } from "next/navigation";

export function ScheduleMeetingForm() {
  const router = useRouter();
  const [participantSearch, setParticipantSearch] = useState("");
  const { participants: participantsOptions } =
    useParticipants(participantSearch);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom");
  
  const user = useUser()?.user;
  const userTimezone = user?.preference?.timezone;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<MeetingFormData>({
    resolver: zodResolver(meetingFormSchema),
    defaultValues: {
      subject: "",
      hostId: user?.userId,
      scheduledStartLocal: "",
      scheduledEndLocal: "",
      meetingPassword: "",
      timezone: userTimezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      description: "",
      maxParticipants: 100,
      recordingEnabled: false,
      transcriptionEnabled: true,
      translationEnabled: true,
      reminderDurationMin: 5,
      participants: [],
    },
  });

  useEffect(() => {
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (start) setValue("scheduledStartLocal", new Date(start).toISOString());
    if (end) setValue("scheduledEndLocal", new Date(end).toISOString());

    // If only start exists, auto set end = start + 15min
    if (start && !end) {
      const s = new Date(start);
      const e = new Date(s.getTime() + 15 * 60000);
      setValue("scheduledEndLocal", e.toISOString());
    }
  }, [searchParams, setValue]);
  const subjectValue = watch("subject") || "";
  const descriptionValue = watch("description") || "";

  // Load hostId from localStorage on mount
  useEffect(() => {
    const storedHostId = getStoredHostId();
    if (storedHostId) {
      setValue("hostId", storedHostId);
    }
  }, [setValue]);

  const durationOptions = [
    { label: "5 minutes", minutes: 5 },
    { label: "10 minutes", minutes: 10 },
    { label: "15 minutes", minutes: 15 },
    { label: "30 minutes", minutes: 30 },
    { label: "1 hours", minutes: 60 },
  ];

  const onSubmit = async (data: MeetingFormData) => {
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const startIso = data.scheduledStartLocal;
      const endIso = data.scheduledEndLocal;
      const startUtc = new Date(startIso);

      // Check if start time is in the future
      const now = new Date();
      if (startUtc <= now) {
        setSubmitMessage({
          type: "error",
          text: "Start time must be in the future",
        });
        setIsSubmitting(false);
        return;
      }

      data?.participants?.forEach((p) => {
        if (p.isGuest) {
          p.userId = undefined;
          p.name = "Guest Participant";
        }
      });

      await createMeeting({
        hostId: data.hostId.trim(),
        subject: data.subject.trim(),
        scheduledStartTime: startIso,
        scheduledEndTime: endIso,
        participants:
          data.participants.length > 0 ? data.participants : undefined,
        meetingDetails: {
          meetingPassword: data.meetingPassword?.trim() || undefined,
          timezone: data.timezone,
          description: data.description?.trim() || undefined,
          maxParticipants: data.maxParticipants,
          recordingEnabled: data.recordingEnabled,
          transcriptionEnabled: data.transcriptionEnabled,
          translationEnabled: data.translationEnabled,
          reminderDurationMin: data.reminderDurationMin,
        },
      });

      // Reset form but keep hostId
      const hostId = data.hostId;
      reset();
      setValue("hostId", hostId);
      setParticipantSearch("");

      toast.success("Meeting scheduled successfully", {
        description: "Your meeting has been created.",
      });
      if (redirectedFrom === "calendar") {
        router.push("/meetings/calendar");
        return;
      }
      router.push("/meetings/upcoming");
    } catch (error) {
      const axiosError = error as AxiosError<{
        message?: string;
        errors?: Record<string, string>;
      }>;

      let errorMessage = "Failed to schedule meeting";

      if (axiosError.response?.data) {
        const { message, errors: validationErrors } = axiosError.response.data;

        if (validationErrors && Object.keys(validationErrors).length > 0) {
          // Show first validation error
          const firstError = Object.values(validationErrors)[0];
          errorMessage = firstError || message || errorMessage;
        } else if (message) {
          errorMessage = message;
        }
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }

      setSubmitMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Subject */}
      <div className="space-y-1.5">
        <label
          htmlFor="subject"
          className="text-xs font-medium text-muted-foreground"
        >
          Subject <span className="text-red-500">*</span>
        </label>
        <Input
          id="subject"
          maxLength={200}
          {...register("subject")}
          placeholder="e.g., Weekly AI Standup"
          className={errors.subject ? "border-red-500" : ""}
        />
        <p className="text-xs text-muted-foreground text-right">
          {subjectValue.length} / 200
        </p>
        {errors.subject && (
          <p className="text-xs text-red-500">{errors.subject.message}</p>
        )}
      </div>

      {/* Host ID (hidden if auto-filled) */}
      <input type="hidden" {...register("hostId")} />
      {errors.hostId && (
        <p className="text-xs text-red-500">{errors.hostId.message}</p>
      )}

      {/* Participants */}
      <div className="space-y-1.5">
        <label
          htmlFor="participants"
          className="text-xs font-medium text-muted-foreground"
        >
          Participants
        </label>
        <Controller
          name="participants"
          control={control}
          render={({ field }) => (
            <ParticipantsSelect
              participants={participantsOptions}
              value={field.value}
              onChange={field.onChange}
              search={participantSearch}
              onSearchChange={setParticipantSearch}
              error={errors.participants?.message}
            />
          )}
        />
      </div>

      {/* Date & Time */}
      <div className="space-y-1.5">
        <Controller
          name="scheduledStartLocal"
          control={control}
          render={({ field: startField }) => (
            <Controller
              name="scheduledEndLocal"
              control={control}
              render={({ field: endField }) => (
                <DateTimeWithDuration
                  start={startField.value}
                  end={endField.value}
                  timezone={watch("timezone")}
                  setStart={startField.onChange}
                  setEnd={endField.onChange}
                />
              )}
            />
          )}
        />
        {(errors.scheduledStartLocal || errors.scheduledEndLocal) && (
          <p className="text-xs text-red-500">
            {errors.scheduledStartLocal?.message ||
              errors.scheduledEndLocal?.message}
          </p>
        )}
      </div>

      {/* Timezone */}
      <div className="space-y-1.5">
        <label
          htmlFor="timezone"
          className="text-xs font-medium text-muted-foreground"
        >
          Timezone <span className="text-red-500">*</span>
        </label>

        <Controller
          name="timezone"
          control={control}
          render={({ field }) => (
            <TimezoneSelector value={field.value} onChange={field.onChange} />
          )}
        />

        {errors.timezone && (
          <p className="text-xs text-red-500">{errors.timezone.message}</p>
        )}
      </div>

      {/* Meeting Password */}
      {/* <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="text-xs font-medium text-muted-foreground"
        >
          Meeting Password (Optional)
        </label>

        <div className="relative">
          <Input
            id="password"
            type={showMeetingPassword ? "text" : "password"}
            {...register("meetingPassword")}
            placeholder="Minimum 6 characters"
            className="pr-10"
            autoComplete="new-password"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />

          <button
            type="button"
            onClick={() => setShowMeetingPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
            aria-label={
              showMeetingPassword
                ? "Hide meeting password"
                : "Show meeting password"
            }
          >
            {showMeetingPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        {errors.meetingPassword && (
          <p className="text-xs text-red-500">
            {errors.meetingPassword.message}
          </p>
        )}
      </div> */}

      {/* Max Participants */}
      <div className="space-y-1.5">
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="space-y-1">
            <label
              htmlFor="maxParticipants"
              className="text-xs font-medium text-muted-foreground"
            >
              Max Participants <span className="text-red-500">*</span>
            </label>
            <Input
              id="maxParticipants"
              type="number"
              min={2}
              max={1000}
              {...register("maxParticipants", { valueAsNumber: true })}
              className={errors.maxParticipants ? "border-red-500" : ""}
            />
            {errors.maxParticipants && (
              <p className="text-xs text-red-500">
                {errors.maxParticipants.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Range: 2-1000 participants
            </p>
          </div>
          <Controller
            name="reminderDurationMin"
            control={control}
            render={({ field }) => (
              <CommonSelect
                label="Reminder"
                mandatory={true}
                placeholder="Select duration"
                value={String(field.value ?? 5)}
                options={durationOptions.map((d) => ({
                  label: d.label,
                  value: String(d.minutes),
                }))}
                onChange={(value) => {
                  const minutes = Number(value);
                  field.onChange(minutes);
                }}
              />
            )}
          ></Controller>
        </div>
      </div>
      {/* Description */}
      <div className="space-y-1.5">
        <label
          htmlFor="description"
          className="text-xs font-medium text-muted-foreground"
        >
          Description
        </label>
        <textarea
          id="description"
          {...register("description")}
          className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Add meeting agenda or notes..."
          maxLength={1000}
        />
        <p className="text-xs text-muted-foreground text-right">
          {descriptionValue.length} / 1000
        </p>
        {errors.description && (
          <p className="text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      {/* Feature toggles */}
      {/* <div className="space-y-1.5">
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <Controller
            name="recordingEnabled"
            control={control}
            render={({ field }) => (
              <CheckboxButtonGroup
                value={field.value}
                label="Recording"
                onChange={field.onChange}
                onLabel="Enable"
                offLabel="Disable"
              />
            )}
          />

          <Controller
            name="transcriptionEnabled"
            control={control}
            render={({ field }) => (
              <CheckboxButtonGroup
                value={field.value}
                label="Transcription"
                onChange={field.onChange}
                onLabel="Enable"
                offLabel="Disable"
              />
            )}
          />

          <Controller
            name="translationEnabled"
            control={control}
            render={({ field }) => (
              <CheckboxButtonGroup
                value={field.value}
                label="Translation"
                onChange={field.onChange}
                onLabel="Enable"
                offLabel="Disable"
              />
            )}
          />
        </div>
      </div> */}

      {/* Submit message */}
      {submitMessage && (
        <div
          className={`p-3 rounded-md text-sm ${submitMessage.type === "error"
            ? "bg-red-50 text-red-600 border border-red-200"
            : "bg-emerald-50 text-emerald-600 border border-emerald-200"
            }`}
        >
          {submitMessage.text}
        </div>
      )}

      {/* Submit button */}
      <div className="pt-2 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            history.back();
          }}
          disabled={isSubmitting}
        >
          Back
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const hostId = watch("hostId");
            reset({
              hostId: hostId,
              subject: "",
              scheduledStartLocal: "",
              scheduledEndLocal: "",
              meetingPassword: "",
              timezone: userTimezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
              description: "",
              maxParticipants: 100,
              recordingEnabled: false,
              transcriptionEnabled: true,
              translationEnabled: true,
              participants: [],
            });
            setValue("hostId", hostId);
            setParticipantSearch("");
            setSubmitMessage(null);
          }}
          disabled={isSubmitting}
        >
          Reset
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Scheduling..." : "Schedule Meeting"}
        </Button>
      </div>
    </form>
  );
}
