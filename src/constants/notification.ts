import { z } from "zod";

export const SENDER_SCHEMA = z.object({
  senderName: z.string().trim().min(1, "Enter the sender name"),
  replyTo: z
    .string()
    .trim()
    .min(1, "Enter the reply-to address")
    .pipe(z.email("Enter a valid email address")),
});
