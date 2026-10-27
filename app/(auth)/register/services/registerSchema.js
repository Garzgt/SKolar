import { z } from "zod";
import { passwordSchema } from "@/shared/lib/passwordRules";

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter your first name"),
    middleName: z.string().trim().optional(),
    lastName: z.string().trim().min(1, "Enter your last name"),
    email: z.string().trim().email("Enter a valid email address"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
