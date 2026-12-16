import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

// Read-only client for public data; the anon SELECT policies decide what it can see.
export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchSiteData() {
  const db = publicClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [content, announcements, events, schedules] = await Promise.all([
    db.from("site_content").select("key, value_en, value_ti, value_sv"),
    db
      .from("announcements")
      .select("id, title, body, published_at")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .order("id")
      .limit(12),
    db
      .from("events")
      .select("id, title, description, category, starts_at, all_day, location, image_url")
      .eq("published", true)
      .gte("starts_at", since)
      .order("starts_at")
      .order("id")
      .limit(60),
    db
      .from("service_schedules")
      .select("id, service_name, day_label, time_label, notes")
      .order("sort_order")
      .order("id")
      .limit(100),
  ]);
  for (const r of [content, announcements, events, schedules]) {
    if (r.error) console.error("Could not load site data", r.error.message);
  }
  return {
    content: content.data ?? [],
    announcements: announcements.data ?? [],
    events: events.data ?? [],
    schedules: schedules.data ?? [],
  };
}
