import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

export async function isAdmin(ctx: Ctx): Promise<boolean> {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error) console.error("role check failed", error.message);
  return data === true;
}

export async function assertAdmin(ctx: Ctx): Promise<void> {
  if (!(await isAdmin(ctx))) throw new Error("Forbidden: administrators only");
}

export function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}
