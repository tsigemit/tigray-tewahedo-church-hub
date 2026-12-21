import { createServerFn } from "@tanstack/react-start";

import { contactSchema, membershipSchema, serviceRequestSchema, volunteerSchema } from "./forms";

async function tellOwner(subject: string, text: string, replyTo: string, key: string) {
  const { notifyOwner } = await import("@lovable.dev/email-js");
  const result = await notifyOwner(
    { subject, text, ...(replyTo ? { replyTo } : {}) },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: key },
  );
  console.log("owner notification", JSON.stringify(result));
}

export const submitMembership = createServerFn({ method: "POST" })
  .inputValidator((d) => membershipSchema.parse(d))
  .handler(async ({ data }) => {
    const { website, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("membership_applications").insert({ id, ...row });
    if (error) {
      console.error("membership insert failed", error.message);
      return { ok: false };
    }
    if (website) return { ok: true };
    await tellOwner(
      "New membership application",
      `Name: ${row.full_name}\nEmail: ${row.email}\nPhone: ${row.phone}\nDate of birth: ${row.date_of_birth}\n\nReview it in the website's administration area.`,
      row.email,
      `membership-${id}`,
    );
    return { ok: true };
  });

export const submitVolunteer = createServerFn({ method: "POST" })
  .inputValidator((d) => volunteerSchema.parse(d))
  .handler(async ({ data }) => {
    const { website, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("volunteer_applications").insert({ id, ...row });
    if (error) {
      console.error("volunteer insert failed", error.message);
      return { ok: false };
    }
    if (website) return { ok: true };
    await tellOwner(
      "New volunteer application",
      `Name: ${row.full_name}\nEmail: ${row.email}\nPhone: ${row.phone}\nInterests: ${row.interests.join(", ")}\nAvailability: ${row.availability}\n\nSkills and experience:\n${row.skills}\n\nReview it in the website's administration area.`,
      row.email,
      `volunteer-${id}`,
    );
    return { ok: true };
  });

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const { website, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({ id, ...row });
    if (error) {
      console.error("contact insert failed", error.message);
      return { ok: false };
    }
    if (website) return { ok: true };
    await tellOwner(
      "New message from the church website",
      `Name: ${row.name}\nEmail: ${row.email}\nSubject: ${row.subject}\n\n${row.message}`,
      row.email,
      `contact-${id}`,
    );
    return { ok: true };
  });

const REQUEST_SUBJECT = { baptism: "New baptism request", wedding: "New wedding service request", funeral: "New funeral service request" } as const;

export const submitServiceRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => serviceRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const { website, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Always saved as "new": a requested date is never confirmed automatically.
    const { error } = await supabaseAdmin.from("service_requests").insert({ id, ...row, status: "new" });
    if (error) {
      console.error("service request insert failed", error.message);
      return { ok: false };
    }
    if (website) return { ok: true };
    const who =
      row.service_type === "baptism"
        ? `Child: ${row.child_first_name} ${row.child_last_name}\nFather: ${row.father_name}\nMother: ${row.mother_name}`
        : row.service_type === "wedding"
          ? `Groom: ${row.groom_name}\nBride: ${row.bride_name}`
          : `Requested by: ${row.requester_name}\nDeceased: ${row.deceased_name}\nFuneral location: ${row.funeral_location}`;
    try {
      await tellOwner(
        REQUEST_SUBJECT[row.service_type],
        `${who}\nPreferred date: ${row.requested_date} (not confirmed)\nPhone: ${row.phone}\nEmail: ${row.email || "not given"}\n\nAdditional information:\n${row.additional_info || "none"}\n\nReview it under Service requests in the website's administration area.`,
        row.email,
        `service-request-${id}`,
      );
    } catch (e) {
      // The request is saved either way; administrators still see it in the administration area.
      console.error("service request notification failed", e instanceof Error ? e.message : e);
    }
    return { ok: true };
  });
