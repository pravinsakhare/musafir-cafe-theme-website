import { createServerFn } from "@tanstack/react-start";
import { submissionSchema } from "./validation";
export const submitMessage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key)
      return {
        success: false,
        message: "Submissions are temporarily unavailable. Please try again later.",
      };
    // Public insert-only access. No admin key and no private read access.
    const headers = new Headers({
      apikey: key,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    });
    if (!key.startsWith("sb_")) headers.set("Authorization", `Bearer ${key}`);
    try {
      const response = await fetch(`${url}/rest/v1/cafe_submissions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          kind: data.kind,
          name: data.name,
          email: data.email,
          title: data.title,
          message: data.message,
        }),
      });
      if (!response.ok) {
        const error: unknown = await response.json();
        const isRateLimit =
          typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof error.message === "string" &&
          error.message.includes("wait a minute");
        return {
          success: false,
          message: isRateLimit
            ? "Please wait a minute before submitting again."
            : "Your message could not be saved. Please try again.",
        };
      }
      return {
        success: true,
        message:
          data.kind === "story"
            ? "Your story is safely with us. Thank you for sharing a little of your journey. It will be reviewed before publication."
            : "Your enquiry is safely with us. Thank you for reaching out.",
      };
    } catch {
      return {
        success: false,
        message: "We couldn’t connect. Please check your connection and try again.",
      };
    }
  });
