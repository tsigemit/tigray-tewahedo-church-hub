import { describe, expect, it } from "vitest";

import { adminEmailSchema, canRemoveAdmin } from "@/lib/admins";
import { resolveContent } from "@/lib/content";
import { contactSchema, membershipSchema, volunteerSchema } from "@/lib/forms";

describe("membership application", () => {
  const valid = { full_name: "Test Person", email: "test@example.com", phone: "0701234567", date_of_birth: "1990-05-14", application: "I would like to join the church." };

  it("accepts full name, email, phone and application", () => {
    expect(membershipSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a real date of birth that is not in the future", () => {
    expect(membershipSchema.safeParse({ ...valid, date_of_birth: "" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, date_of_birth: "1990-02-31" }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...valid, date_of_birth: "2999-01-01" }).success).toBe(false);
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

describe("managing administrators", () => {
  it("invites by a valid email address, matched without regard to capitals", () => {
    expect(adminEmailSchema.parse({ email: " New.Admin@Example.com " })).toEqual({ email: "new.admin@example.com" });
    expect(adminEmailSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });

  it("never removes the main administrator or the person doing the removing", () => {
    expect(canRemoveAdmin({ user_id: "main", can_manage_admins: true }, "other")).toBe(false);
    expect(canRemoveAdmin({ user_id: "me", can_manage_admins: false }, "me")).toBe(false);
    expect(canRemoveAdmin({ user_id: "invited", can_manage_admins: false }, "main")).toBe(true);
  });
});

describe("unverified church information", () => {
  it("is marked as a placeholder until an administrator writes it", () => {
    expect(resolveContent([], "about_history", "en").isPlaceholder).toBe(true);
    const rows = [{ key: "about_history", value_en: "Our history.", value_ti: "", value_sv: "" }];
    expect(resolveContent(rows, "about_history", "sv")).toEqual({ text: "Our history.", isPlaceholder: false });
  });
});
