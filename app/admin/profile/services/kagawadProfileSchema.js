import { buildApplicationSchema } from "@/app/scholar/application/services/applicationSchema";

// Same fields/rules as the scholar application form's Personal step -
// profiles.birthdate/sex/address/contact_no are shared columns, not
// application-specific ones. No guardian fields here (unlike the scholar
// Profile page) since a Kagawad admin account has no guardian paperwork.
export const kagawadProfileInfoSchema = buildApplicationSchema(false).pick({
  firstName: true,
  middleName: true,
  lastName: true,
  birthdate: true,
  sex: true,
  address: true,
  contactNo: true,
});
