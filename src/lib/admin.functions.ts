import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { assertAdmin, check, isAdmin } from "./admin.server";
import { canManageAdmins } from "./admins.server";
import { CONTENT_KEYS } from "./content";
import { FORM_TEXT_KEYS, formTextStorageKey } from "./form-texts";
import { EVENT_CATEGORIES, SERVICE_REQUEST_STATUSES, SUBMISSION_STATUSES } from "./forms";

// Every function here checks the administrator role itself; the page guard only shapes the screen.

export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await isAdmin(context);
    return { isAdmin: admin, canManageAdmins: admin && (await canManageAdmins(context)) };
  });

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = context.supabase;
    const [announcements, events, schedules, content, membership, volunteer, contact, requests] = await Promise.all([
      db.from("announcements").select("*").order("published_at", { ascending: false }).order("id").limit(500),
      db.from("events").select("*").order("starts_at", { ascending: false }).order("id").limit(500),
      db.from("service_schedules").select("*").order("sort_order").order("id").limit(500),
      db.from("site_content").select("key, value_en, value_ti, value_sv"),
      db.from("membership_applications").select("*").order("created_at", { ascending: false }).order("id").limit(500),
      db.from("volunteer_applications").select("*").order("created_at", { ascending: false }).order("id").limit(500),
      db.from("contact_messages").select("*").order("created_at", { ascending: false }).order("id").limit(500),
      db.from("service_requests").select("*").order("created_at", { ascending: false }).order("id").limit(500),
    ]);
    return {
      announcements: check(announcements) ?? [],
      events: check(events) ?? [],
      schedules: check(schedules) ?? [],
      content: check(content) ?? [],
      membership: check(membership) ?? [],
      volunteer: check(volunteer) ?? [],
      contact: check(contact) ?? [],
      requests: check(requests) ?? [],
    };
  });

const id = z.string().uuid();

const announcementInput = z.object({
  id: id.nullable(),
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().max(5000),
  published: z.boolean(),
});

export const saveAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => announcementInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row = { title: data.title, body: data.body, published: data.published, updated_at: new Date().toISOString() };
    check(
      data.id
        ? await context.supabase.from("announcements").update(row).eq("id", data.id)
        : await context.supabase.from("announcements").insert(row),
    );
    return { ok: true };
  });

const eventInput = z.object({
  id: id.nullable(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000),
  category: z.enum(EVENT_CATEGORIES),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  location: z.string().trim().max(300),
  // A full link, or one of the site's own built-in pictures.
  image_url: z
    .string()
    .max(2000)
    .refine((v) => v.startsWith("/__l5e/assets-v1/") || z.string().url().safeParse(v).success)
    .nullable(),
  published: z.boolean(),
});

export const saveEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => eventInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row = {
      title: data.title,
      description: data.description,
      category: data.category,
      // Wall-clock time kept in UTC; all-day events sit at noon so the date never shifts.
      starts_at: `${data.date}T${data.time ?? "12:00"}:00Z`,
      all_day: data.time === null,
      location: data.location,
      image_url: data.image_url,
      published: data.published,
      updated_at: new Date().toISOString(),
    };
    check(
      data.id
        ? await context.supabase.from("events").update(row).eq("id", data.id)
        : await context.supabase.from("events").insert(row),
    );
    return { ok: true };
  });

const scheduleInput = z.object({
  id: id.nullable(),
  service_name: z.string().trim().min(1).max(200),
  day_label: z.string().trim().max(200),
  time_label: z.string().trim().max(200),
  notes: z.string().trim().max(500),
  sort_order: z.number().int().min(0).max(9999),
});

export const saveSchedule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => scheduleInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id: rowId, ...rest } = data;
    const row = { ...rest, updated_at: new Date().toISOString() };
    check(
      rowId
        ? await context.supabase.from("service_schedules").update(row).eq("id", rowId)
        : await context.supabase.from("service_schedules").insert(row),
    );
    return { ok: true };
  });

const TABLES = [
  "announcements",
  "events",
  "service_schedules",
  "membership_applications",
  "volunteer_applications",
  "contact_messages",
  "service_requests",
] as const;

export const deleteRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ table: z.enum(TABLES), id }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    check(await context.supabase.from(data.table).delete().eq("id", data.id));
    return { ok: true };
  });

const reviewInput = z.object({
  table: z.enum(["membership_applications", "volunteer_applications", "contact_messages"]),
  id,
  status: z.enum(SUBMISSION_STATUSES),
  admin_notes: z.string().trim().max(2000),
});

export const reviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => reviewInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    check(
      await context.supabase
        .from(data.table)
        .update({ status: data.status, admin_notes: data.admin_notes, updated_at: new Date().toISOString() })
        .eq("id", data.id),
    );
    return { ok: true };
  });

const requestReviewInput = z.object({
  id,
  status: z.enum(SERVICE_REQUEST_STATUSES),
  admin_notes: z.string().trim().max(2000),
});

export const reviewServiceRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => requestReviewInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    check(
      await context.supabase
        .from("service_requests")
        .update({ status: data.status, admin_notes: data.admin_notes, updated_at: new Date().toISOString() })
        .eq("id", data.id),
    );
    return { ok: true };
  });

const keys = [...CONTENT_KEYS.map((c) => c.key), ...FORM_TEXT_KEYS.map(formTextStorageKey)] as [string, ...string[]];
const contentInput = z.object({
  key: z.enum(keys),
  value_en: z.string().trim().max(8000),
  value_ti: z.string().trim().max(8000),
  value_sv: z.string().trim().max(8000),
});

export const saveContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => contentInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    check(
      await context.supabase
        .from("site_content")
        .upsert({ ...data, updated_at: new Date().toISOString() }, { onConflict: "key" }),
    );
    return { ok: true };
  });

const BUCKET = "event-images";
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

// Step 1: a one-time upload ticket for a picture. Step 2 (below) returns its long-lived link.
export const createEventImageUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ type: z.enum(["image/jpeg", "image/png", "image/webp"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `${crypto.randomUUID()}.${EXT[data.type]}`;
    const { data: signed, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !signed) throw new Error(error?.message ?? "Could not prepare the upload");
    return { path: signed.path, token: signed.token };
  });

export const getEventImageUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ path: z.string().regex(/^[0-9a-f-]{36}\.(jpg|png|webp)$/) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const tenYears = 60 * 60 * 24 * 365 * 10;
    const { data: signed, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(data.path, tenYears);
    if (error || !signed) throw new Error(error?.message ?? "Could not read the picture");
    // The link must use the browser-facing address of the backend.
    const publicBase = process.env["VITE_SUPABASE_URL"] ?? process.env["SUPABASE_URL"]!;
    const url = new URL(signed.signedUrl);
    const base = new URL(publicBase);
    url.protocol = base.protocol;
    url.host = base.host;
    return { url: url.toString() };
  });
