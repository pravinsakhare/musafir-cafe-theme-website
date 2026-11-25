import { z } from "zod";
export const submissionSchema = z
  .object({
    kind: z.enum(["enquiry", "story"]),
    name: z.string().trim().min(1, "Please enter your name.").max(100),
    email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(255),
    title: z.string().trim().max(160).default(""),
    message: z
      .string()
      .trim()
      .min(10, "Please write at least 10 characters.")
      .max(3000, "Please keep your message under 3,000 characters."),
    website: z.string().max(0, "Unable to submit this message.").default(""),
  })
  .superRefine((value, context) => {
    if (value.kind === "story" && value.title.length < 3)
      context.addIssue({
        code: "custom",
        path: ["title"],
        message: "Give your story a title of at least 3 characters.",
      });
  });
export type Submission = z.infer<typeof submissionSchema>;
