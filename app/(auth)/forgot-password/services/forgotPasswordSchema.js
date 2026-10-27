import { z } from "zod";
import { passwordSchema } from "@/shared/lib/passwordRules";

export const requestCodeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    code: z.string().length(6, "Enter the 6-digit code"),
    newPassword: passwordSchema,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords don't match",
    path: ["confirmNewPassword"],
  });
