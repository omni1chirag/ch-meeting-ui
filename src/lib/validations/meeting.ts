import { z } from "zod";
import { DateUtils } from "@/lib/utils/date-utils";

export const participantSchema = z.object({
    uniqueId: z.string().optional(),
    participantId: z.string().optional(),
    userId: z.string().optional(),
    name: z.string(),
    email: z
        .string()
        .optional()
        .refine(
            (value) =>
                !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
            {
                message: "Invalid email address",
            }
        ),
    mobileNumber: z.string().optional(),
    userName: z.string().optional(),
    isGuest: z.boolean().optional(),
});

export type Participant = z.infer<typeof participantSchema>;
const validTimezones = Intl.supportedValuesOf("timeZone");
export const meetingFormSchema = z
    .object({
        subject: z.string().min(1, "Subject is required").min(3, "Subject must be at least 3 characters").max(200, "Subject must be under 200 characters"),
        hostId: z.string().min(1),

        scheduledStartLocal: z.string().min(1, "Start time is required"),
        scheduledEndLocal: z.string().min(1, "End time is required"),

        meetingPassword: z.string().min(6, "Password must be at least 6 characters").max(50, "Password cannot exceed 50 characters").optional().or(z.literal("")),
        timezone: z
    .string()
    .refine(
      (tz) => validTimezones.includes(tz),
      "Invalid timezone selected"
    ),

        description: z.string().max(1000, "Description is too long").optional().or(z.literal("")),
        maxParticipants: z.number().int().min(2, "At least 2 participants required").max(1000, "Maximum of 1000 participants"),

        recordingEnabled: z.boolean(),
        transcriptionEnabled: z.boolean(),
        translationEnabled: z.boolean(),

        participants: z.array(z.any()),
        reminderDurationMin: z.number().min(1, "Notification duration is required"),
    })
    .superRefine((data, ctx) => {
        const { scheduledStartLocal, scheduledEndLocal, timezone } = data;

        if (!scheduledStartLocal || !scheduledEndLocal) return;

        if (DateUtils.isInvalid(scheduledStartLocal)) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledStartLocal"],
                message: "Invalid start date",
            });
            return;
        }

        if (DateUtils.isInvalid(scheduledEndLocal)) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledEndLocal"],
                message: "Invalid end date",
            });
            return;
        }

        
        if (DateUtils.isPast(scheduledStartLocal, timezone)) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledStartLocal"],
                message: "Start time must be in the future",
            });
        }

        const diffMinutes = DateUtils.diffMinutes(
            scheduledStartLocal,
            scheduledEndLocal
        );

        if (diffMinutes <= 0) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledEndLocal"],
                message: "End time must be after start time",
            });
            return;
        }

        if (diffMinutes < 5) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledEndLocal"],
                message: "Meeting must be at least 5 minutes long",
            });
        }

        if (
            DateUtils.diffHours(scheduledStartLocal, scheduledEndLocal) > 24
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["scheduledEndLocal"],
                message: "Meeting cannot be longer than 24 hours",
            });
        }
    });

export type MeetingFormData = z.output<typeof meetingFormSchema>;
