import { createServerFn } from "@tanstack/react-start";

import { contactSchema, membershipSchema, volunteerSchema } from "./forms";

async function tellOwner(subject: string, text: string, replyTo: string, key: string) {
  const { notifyOwner } = await import("@lovable.dev/email-js");
  const result = await notifyOwner(
    { subject, text, replyTo },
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
      `Name: ${row.full_name}\nEmail: ${row.email}\nPhone: ${row.phone}\nDate of birth: ${row.date_of_birth}\n\n${row.application}\n\nReview it in the website's administration area.`,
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
