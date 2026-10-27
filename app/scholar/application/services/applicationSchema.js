import { z } from "zod";

export function buildApplicationSchema(requireGwa) {
  return z.object({
    firstName: z.string().trim().min(1, "Enter your first name"),
    middleName: z.string().trim().optional(),
    lastName: z.string().trim().min(1, "Enter your last name"),
    birthdate: z.string().min(1, "Enter your birthdate"),
    sex: z.enum(["male", "female"], { message: "Select your sex" }),
    address: z.string().trim().min(1, "Enter your complete address"),
    contactNo: z.string().trim().min(1, "Enter your contact number"),

    school: z.string().trim().min(1, "Enter your school name"),
    course: z.string().trim().min(1, "Enter your course or strand"),
    yearLevel: z.string().trim().min(1, "Select your year level"),
    gwa: requireGwa
      ? z
          .string()
          .trim()
          .min(1, "Enter your GWA")
          .refine(
            (v) => !Number.isNaN(Number(v)) && Number(v) >= 60 && Number(v) <= 100,
            "Enter a valid GWA between 60 and 100"
          )
      : z.string().optional(),

    guardianName: z.string().trim().min(1, "Enter your parent/guardian's name"),
    guardianContact: z.string().trim().min(1, "Enter your parent/guardian's contact number"),

    ewalletType: z.enum(["gcash", "maya"], { message: "Select GCash or Maya" }),
    ewalletName: z.string().trim().min(1, "Enter the e-wallet account name"),
    ewalletNumber: z.string().trim().min(1, "Enter the e-wallet account number"),
  });
}

export const STEPS = [
  {
    key: "personal",
    label: "Personal",
    fields: ["firstName", "middleName", "lastName", "birthdate", "sex", "address", "contactNo"],
  },
  {
    key: "school",
    label: "School",
    fields: ["school", "course", "yearLevel", "gwa"],
  },
  {
    key: "guardian",
    label: "Guardian",
    fields: ["guardianName", "guardianContact"],
  },
  {
    key: "ewallet",
    label: "E-wallet",
    fields: ["ewalletType", "ewalletName", "ewalletNumber"],
  },
];
