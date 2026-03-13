import { z } from "zod"

export const userProfileSchema = z
    .object({
        userId: z.string().optional(),
        firstName: z.string().min(2, "First name is required"),
        lastName: z.string().min(2, "Last name is required"),
        gender: z.string().optional(),
        avatar: z.string().optional(),
        email: z
            .email("Invalid email address"),

        mobileNumber: z
            .string()
            .optional()
            .refine(
                (val) => !val || /^[0-9]{10}$/.test(val),
                "Mobile number must be 10 digits"
            ),
        preference:  z.object({
            timezone: z.string().optional(),
            languageCode: z.string().optional(),
            recordingEnabled: z.boolean(),
            transcriptionEnabled: z.boolean(),
            translationEnabled: z.boolean(),
        }),

    })

export type UserProfileFormValues = z.infer<typeof userProfileSchema>
