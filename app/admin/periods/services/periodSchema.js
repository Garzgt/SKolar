import { z } from "zod";

export const periodSchema = z
  .object({
    schoolYear: z
      .string()
      .trim()
      .min(1, "Enter a school year")
      .regex(/^\d{4}-\d{4}$/, "Use the format 2025-2026"),
    semester: z.string().trim().min(1, "Enter a semester"),
    type: z.enum(["new", "renewal"], { message: "Select a type" }),
    openDate: z.string().min(1, "Enter an open date"),
    closeDate: z.string().min(1, "Enter a close date"),
    slots: z
      .string()
      .trim()
      .min(1, "Enter the number of slots")
      .refine((v) => Number.isInteger(Number(v)) && Number(v) > 0, "Slots must be a whole number greater than 0"),
    stipendAmount: z
      .string()
      .trim()
      .min(1, "Enter the stipend amount")
      .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, "Enter a valid amount"),
    budget: z
      .string()
      .trim()
      .min(1, "Enter the total budget")
      .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, "Enter a valid amount"),
    requireGwa: z.boolean(),
    minGwa: z.string().trim().optional(),
  })
  .refine((data) => data.closeDate >= data.openDate, {
    message: "Close date must be on or after the open date",
    path: ["closeDate"],
  })
  .refine((data) => !data.requireGwa || (data.minGwa && data.minGwa.trim().length > 0), {
    message: "Enter a minimum GWA",
    path: ["minGwa"],
  })
  .refine(
    (data) =>
      !data.requireGwa ||
      !data.minGwa ||
      (!Number.isNaN(Number(data.minGwa)) && Number(data.minGwa) >= 60 && Number(data.minGwa) <= 100),
    { message: "Enter a valid GWA between 60 and 100", path: ["minGwa"] }
  );
