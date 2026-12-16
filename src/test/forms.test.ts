import { describe, expect, it } from "vitest";

import { resolveContent } from "@/lib/content";
import { contactSchema, membershipSchema, volunteerSchema } from "@/lib/forms";

describe("membership application", () => {
  const valid = { full_name: "Test Person", email: "test@example.com", phone: "0701234567", application: "I would like to join the church." };

  it("accepts full name, email, phone and application", () => {
    expect(membershipSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a full name, a valid email and a phone number", () => {
    expect(membershipSchema.safeParse({ ...valid, full_name: "" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, phone: "" }).success).toBe(false);
  });
});

describe("volunteer application", () => {
  const valid = { full_name: "Test Person", email: "test@example.com", interests: ["choir"], availability: "Sunday mornings" };

  it("requires at least one known area of interest", () => {
    expect(volunteerSchema.safeParse(valid).success).toBe(true);
    expect(volunteerSchema.safeParse({ ...valid, interests: [] }).success).toBe(false);
    expect(volunteerSchema.safeParse({ ...valid, interests: ["unknown"] }).success).toBe(false);
  });
});

describe("contact message", () => {
  it("requires a message", () => {
    expect(contactSchema.safeParse({ name: "Test Person", email: "test@example.com", message: "" }).success).toBe(false);
  });
});

describe("unverified church information", () => {
  it("is marked as a placeholder until an administrator writes it", () => {
    expect(resolveContent([], "about_history", "en").isPlaceholder).toBe(true);
    const rows = [{ key: "about_history", value_en: "Our history.", value_ti: "", value_sv: "" }];
    expect(resolveContent(rows, "about_history", "sv")).toEqual({ text: "Our history.", isPlaceholder: false });
  });
});
