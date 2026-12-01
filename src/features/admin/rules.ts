import { z } from "zod";
export const reviewSchema = z.object({
  id: z.string().uuid(),
  state: z.enum(["pending", "approved", "rejected", "read"]),
});
export function canReview(kind: string, state: string) {
  return kind === "story"
    ? ["pending", "approved", "rejected"].includes(state)
    : kind === "enquiry" && ["pending", "read"].includes(state);
}
