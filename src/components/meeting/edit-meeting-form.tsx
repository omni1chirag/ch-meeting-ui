"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ParticipantsSelect } from "@/components/ui/participants-select";
import { DateTimeWithDuration } from "@/components/ui/datetime-picker";
import { TimezoneSelector } from "@/components/shared/TimezoneSelect";
import { CommonSelect } from "@/components/fields/common-select";

import {
  getMeeting,
  updateMeeting,
  type UpdateMeetingPayload,
} from "@/services/meeting.service";

import { useParticipants } from "@/hooks/use-participants";
import {
  meetingFormSchema,
  type MeetingFormData,
} from "@/lib/validations/meeting";

import type { Meeting } from "@/types/meeting";
import { AxiosError } from "axios";
import { fromZonedTime } from "date-fns-tz";

export default function EditMeetingForm() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const router = useRouter();

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [participantSearch, setParticipantSearch] = useState("");
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { participants: participantsOptions } =
    useParticipants(participantSearch);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MeetingFormData>({
    resolver: zodResolver(meetingFormSchema),
  });

  const subjectValue = watch("subject") || "";
  const descriptionValue = watch("description") || "";

  const durationOptions = [
    { label: "5 minutes", minutes: 5 },
    { label: "10 minutes", minutes: 10 },
    { label: "15 minutes", minutes: 15 },
    { label: "30 minutes", minutes: 30 },
    { label: "1 hour", minutes: 60 },
  ];

  /* ---------------- Load Meeting ---------------- */
  useEffect(() => {
    async function loadMeeting() {
      try {
        const data = await getMeeting(meetingId);
        setMeeting(data);

        reset({
          subject: data.subject ?? "",
          hostId: data.hostId,

          scheduledStartLocal: data.scheduledStartTime,
          scheduledEndLocal: data.scheduledEndTime,

          timezone:
            data.timezone ??
            Intl.DateTimeFormat().resolvedOptions().timeZone,

          description: data.description ?? "",
          maxParticipants: data.maxParticipants ?? 100,

          recordingEnabled: data.recordingEnabled ?? false,
          transcriptionEnabled: data.transcriptionEnabled ?? true,
          translationEnabled: data.translationEnabled ?? true,

          reminderDurationMin: data.reminderDurationMin ?? 15,

          participants: Array.isArray(data.participants)
            ? data.participants.map((p) => ({
                userId: p.userId,
                email: p.email,
                name: p.name,
                isHost: p.isHost
              }))
            : [],
        });
      } catch {
        toast.error("Failed to load meeting");
      } finally {
        setLoading(false);
      }
    }

    loadMeeting();
  }, [meetingId, reset]);

  /* ---------------- Submit ---------------- */
  const onSubmit = async (data: MeetingFormData) => {
    setSubmitMessage(null);
    if (!meeting) return;

    data?.participants?.forEach((p) => {
        if (p.isGuest) {
          p.userId = undefined;
          p.name = "Guest Participant";
        }
    });

    const utcStart = fromZonedTime(data.scheduledStartLocal, data.timezone);
    const utcEnd = fromZonedTime(data.scheduledEndLocal, data.timezone);


    const payload: UpdateMeetingPayload = {
      subject: data.subject.trim(),
      scheduledStartTime: utcStart.toISOString(),
      scheduledEndTime: utcEnd.toISOString(),
      participants: data.participants,
      meetingDetails: {
        timezone: data.timezone,
        description: data.description?.trim(),
        maxParticipants: data.maxParticipants,
        recordingEnabled: data.recordingEnabled,
        transcriptionEnabled: data.transcriptionEnabled,
        translationEnabled: data.translationEnabled,
        reminderDurationMin: data.reminderDurationMin,
      },
    };

    try {
      await updateMeeting(meetingId, payload);
      toast.success("Meeting updated successfully");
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
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!meeting)
    return <div className="p-6 text-red-500">Meeting not found</div>;

  /* ---------------- UI ---------------- */
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

      {/* Subject */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          Subject <span className="text-red-500">*</span>
        </label>
        <Input
          maxLength={200}
          {...register("subject")}
          className={errors.subject ? "border-red-500" : ""}
        />
        <p className="text-xs text-muted-foreground text-right">
          {subjectValue.length} / 200
        </p>
        {errors.subject && (
          <p className="text-xs text-red-500">{errors.subject.message}</p>
        )}
      </div>

      {/* Participants */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">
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
        <label className="text-xs font-medium text-muted-foreground">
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

      {/* Max Participants & Reminder */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Max Participants <span className="text-red-500">*</span>
          </label>
          <Input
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
        </div>

        <Controller
          name="reminderDurationMin"
          control={control}
          render={({ field }) => (
            <CommonSelect
              label="Reminder"
              mandatory
              value={String(field.value ?? 15)}
              options={durationOptions.map((d) => ({
                label: d.label,
                value: String(d.minutes),
              }))}
              onChange={(v) => field.onChange(Number(v))}
            />
          )}
        />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          Description
        </label>
        <textarea
          {...register("description")}
          className="min-h-20 w-full rounded-md border px-3 py-2 text-sm"
          maxLength={1000}
        />
        <p className="text-xs text-muted-foreground text-right">
          {descriptionValue.length} / 1000
        </p>
        {errors.description && (
          <p className="text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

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

      {/* Actions */}
      <div className="pt-2 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
