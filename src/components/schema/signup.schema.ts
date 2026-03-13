import { z } from "zod"

export const signupSchema = z
    .object({
        firstName: z.string().min(2, "First name is required"),
        lastName: z.string().min(2, "Last name is required"),

        email: z
            .email("Invalid email address"),

        mobileNumber: z
            .string()
            .transform((val) => (val?.trim() === "" ? undefined : val))
            .optional()
            .refine(
                (val) => val === undefined || /^[0-9]{10}$/.test(val),
                "Mobile number must be 10 digits"
            ),

        username: z.string().min(3, "Username must be at least 3 characters"),

        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(64, "Password must be at most 64 characters")
            .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
            .regex(/[a-z]/, "Password must contain at least one lowercase letter")
            .regex(/\d/, "Password must contain at least one number")
            .regex(/[@$!%*?&]/, "Password must contain at least one special character (@$!%*?&)"),


        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match",
    })

export type SignupFormValues = z.infer<typeof signupSchema>
