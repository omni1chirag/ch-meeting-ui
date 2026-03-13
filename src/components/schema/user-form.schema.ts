import { z } from "zod";

export const userFormSchema = z.object({
  userId: z.string().optional(),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  avatar: z.string().optional(),
  email: z.email("Invalid email address"),
  roleId: z.preprocess(
    (val: string) => val ?? "",
    z.string().min(1, "Role is required")
  ),
  username: z.string().min(3, "Username must be at least 3 characters"),
  mobileNumber: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[0-9]{10}$/.test(val),
      "Mobile number must be 10 digits"
    ),
});

export const createUserSchema = userFormSchema.extend({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must be at most 64 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(
      /[@$!%*?&]/,
      "Password must contain at least one special character (@$!%*?&)"
    ),
});

export type UserFormValues = z.infer<
  typeof userFormSchema | typeof createUserSchema
>;
