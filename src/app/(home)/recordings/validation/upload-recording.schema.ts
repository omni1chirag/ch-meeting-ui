import { z } from "zod";
import { DateUtils } from "@/lib/utils/date-utils";
import { useUser } from "@/components/context/user-context";

const validTimezones = Intl.supportedValuesOf("timeZone");


export const uploadRecordingSchema = z
  .object({
    meetingTitle: z
      .string()
      .min(1, "Meeting title is required")
      .min(3, "Meeting title must be at least 3 characters")
      .max(200, "Meeting title must be under 200 characters"),

    recordingDateTime: z
      .string()
      .min(1, "Recording date & time is required"),

    timezone: z
      .string()
      .refine(
        (tz) => validTimezones.includes(tz),
        "Invalid timezone selected"
      ),

    recordingType: z
      .string()
      .min(1, "Recording type is required"),

    omniParticipants: z
      .array(z.string())
      .min(1, "At least one Omni participant is required"),

    organizationName: z
      .string()
      .min(1, "Organization name is required")
      .max(200, "Organization name is too long"),

    organizationParticipants: z
      .array(z.string())
      .min(1, "At least one organization participant is required"),

    file: z
      .any()
      .refine((file) => !!file, "Recording file is required"),
  })
  .superRefine((data, ctx) => {
    const { recordingDateTime, timezone } = data;

    if (!recordingDateTime) return;

    if (DateUtils.isInvalid(recordingDateTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["recordingDateTime"],
        message: "Invalid recording date",
      });
      return;
    }

    if (DateUtils.isFuture(recordingDateTime, timezone)) {
      ctx.addIssue({
        code: "custom",
        path: ["recordingDateTime"],
        message: "Recording date cannot be in the future",
      });
    }
  });

export type UploadRecordingFormData =
  z.output<typeof uploadRecordingSchema>;
