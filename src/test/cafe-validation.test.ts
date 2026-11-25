import { describe, expect, it } from "vitest";
import { submissionSchema } from "@/features/cafe/validation";

const valid = {
  kind: "enquiry",
  name: "Traveller",
  email: "visitor@example.com",
  message: "A question about a mountain visit.",
};
describe("Café submission validation", () => {
  it("accepts a valid enquiry and normalizes whitespace", () => {
    const result = submissionSchema.parse({
      ...valid,
      name: " Traveller ",
      email: " VISITOR@example.com ",
    });
    expect(result.name).toBe("Traveller");
    expect(result.email).toBe("visitor@example.com");
  });
  it("rejects an invalid email on client and server shared validation", () => {
    expect(submissionSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false);
  });
  it("requires a meaningful story title", () => {
    expect(submissionSchema.safeParse({ ...valid, kind: "story", title: "" }).success).toBe(false);
    expect(
      submissionSchema.safeParse({ ...valid, kind: "story", title: "A mountain morning" }).success,
    ).toBe(true);
  });
  it("rejects oversized messages and names", () => {
    expect(submissionSchema.safeParse({ ...valid, message: "x".repeat(3001) }).success).toBe(false);
    expect(submissionSchema.safeParse({ ...valid, name: "x".repeat(101) }).success).toBe(false);
  });
  it("rejects filled honeypots", () => {
    expect(submissionSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false);
  });
});
