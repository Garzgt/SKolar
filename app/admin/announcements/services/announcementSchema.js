import { z } from "zod";

export const announcementSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(150, "Keep the title under 150 characters"),
  body: z.string().trim().min(1, "Enter the announcement body").max(2000, "Keep the body under 2000 characters"),
  published: z.boolean(),
});
