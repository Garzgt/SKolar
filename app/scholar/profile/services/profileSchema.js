import { z } from "zod";
import { buildApplicationSchema } from "../../application/services/applicationSchema";
import { passwordSchema } from "@/shared/lib/passwordRules";

// Same fields, same rules as the application form's Personal + Guardian
// steps - profiles.birthdate/sex/address/contact_no/guardian_* are shared
// columns, not application-specific ones, so this reuses that schema's
// validation instead of redefining it.
export const profileInfoSchema = buildApplicationSchema(false).pick({
  firstName: true,
  middleName: true,
  lastName: true,
  birthdate: true,
  sex: true,
  address: true,
  contactNo: true,
  guardianName: true,
  guardianContact: true,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords don't match",
    path: ["confirmNewPassword"],
  });
