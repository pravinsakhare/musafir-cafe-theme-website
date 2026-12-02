import { describe, expect, it } from "vitest";
import { canReview, reviewSchema } from "@/features/admin/rules";
describe("Admin review permissions", () => {
  it("allows story approval and rejection", () => {
    expect(canReview("story", "approved")).toBe(true);
    expect(canReview("story", "rejected")).toBe(true);
  });
  it("does not publish enquiries", () => {
    expect(canReview("enquiry", "approved")).toBe(false);
    expect(canReview("enquiry", "read")).toBe(true);
  });
  it("does not mark stories as enquiries read", () => {
    expect(canReview("story", "read")).toBe(false);
  });
  it("rejects unknown statuses and invalid IDs", () => {
    expect(reviewSchema.safeParse({ id: "not-a-uuid", state: "approved" }).success).toBe(false);
    expect(
      reviewSchema.safeParse({ id: "2e15c097-1b0e-42fd-a418-6f0d862f52f5", state: "admin" })
        .success,
    ).toBe(false);
  });
});
