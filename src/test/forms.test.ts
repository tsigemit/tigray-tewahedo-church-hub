import { describe, expect, it } from "vitest";

import { adminEmailSchema, canRemoveAdmin } from "@/lib/admins";
import { resolveContent } from "@/lib/content";
import { resolveText } from "@/lib/form-texts";
import { contactSchema, membershipSchema, SERVICE_REQUEST_STATUSES, serviceRequestSchema, volunteerSchema } from "@/lib/forms";

describe("membership application", () => {
  const valid = { full_name: "Test Person", email: "test@example.com", phone: "0701234567", date_of_birth: "1990-05-14" };

  it("accepts full name, email, phone and date of birth with no written application", () => {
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
    expect(resolveContent([], "about_mission", "en").isPlaceholder).toBe(true);
    const rows = [{ key: "about_mission", value_en: "Our mission.", value_ti: "", value_sv: "" }];
    expect(resolveContent(rows, "about_mission", "sv")).toEqual({ text: "Our mission.", isPlaceholder: false });
  });
});

describe("church service requests", () => {
  const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const baptism = { service_type: "baptism", child_first_name: "Test", child_last_name: "Child", requested_date: soon, father_name: "Test Father", mother_name: "Test Mother", phone: "0701234567" };
  const wedding = { service_type: "wedding", groom_name: "Test Groom", bride_name: "Test Bride", requested_date: soon, phone: "0701234567" };
  const funeral = { service_type: "funeral", requester_name: "Test Person", deceased_name: "Test Deceased", requested_date: soon, funeral_location: "Test cemetery", phone: "0701234567" };

  it("accepts each service with its required fields and no email or additional information", () => {
    for (const r of [baptism, wedding, funeral]) expect(serviceRequestSchema.safeParse(r).success).toBe(true);
  });

  it("requires every required field of each service", () => {
    for (const r of [baptism, wedding, funeral]) {
      for (const key of Object.keys(r)) {
        expect(serviceRequestSchema.safeParse({ ...r, [key]: "" }).success, key).toBe(false);
      }
    }
  });

  it("accepts a valid email but rejects a malformed one", () => {
    expect(serviceRequestSchema.safeParse({ ...wedding, email: "test@example.com" }).success).toBe(true);
    expect(serviceRequestSchema.safeParse({ ...wedding, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects a preferred date that has passed or is not a real date", () => {
    expect(serviceRequestSchema.safeParse({ ...funeral, requested_date: "2020-01-01" }).success).toBe(false);
    expect(serviceRequestSchema.safeParse({ ...funeral, requested_date: "2999-02-31" }).success).toBe(false);
  });

  it("offers only baptism, wedding and funeral", () => {
    expect(serviceRequestSchema.safeParse({ ...wedding, service_type: "blessing" }).success).toBe(false);
  });

  it("has the six statuses in order, starting at new", () => {
    expect(SERVICE_REQUEST_STATUSES).toEqual(["new", "under_review", "contacted", "confirmed", "completed", "cancelled"]);
  });
});

describe("service form wording changed by an administrator", () => {
  const rows = [{ key: "t_req_title", value_en: "Ask for a service", value_ti: "ሓድሽ ኣርእስቲ", value_sv: "" }];

  it("shows the administrator's Tigrinya wording in Tigrinya", () => {
    expect(resolveText(rows, "req_title", "ti")).toBe("ሓድሽ ኣርእስቲ");
  });

  it("keeps the built-in wording of a language that was left empty, and of texts that were not changed", () => {
    expect(resolveText(rows, "req_title", "sv")).toBe("Begär en kyrklig tjänst");
    expect(resolveText(rows, "req_submit", "en")).toBe("Send request");
  });
});
