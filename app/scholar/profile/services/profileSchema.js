import { buildApplicationSchema } from "../../application/services/applicationSchema";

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

// Re-exported from shared/lib/passwordRules.js, which every "change your
// password" form in the app now shares (scholar profile, Kagawad profile,
// Chairman settings, the forced-first-login change page).
export { changePasswordSchema } from "@/shared/lib/passwordRules";
