import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

// Reads the caller's own role row as the caller; never decided with the service-role client.
export async function canManageAdmins(ctx: Ctx): Promise<boolean> {
  const { data, error } = await ctx.supabase
    .from("user_roles")
    .select("can_manage_admins")
    .eq("user_id", ctx.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) console.error("admin manager check failed", error.message);
  return data?.can_manage_admins === true;
}

export async function assertCanManageAdmins(ctx: Ctx): Promise<void> {
  if (!(await canManageAdmins(ctx))) throw new Error("Forbidden: only the main administrator can manage administrators");
}

// Sign-in hook: an unused invitation for this email makes the account an administrator, once.
// A used invitation never grants again, so a removed administrator stays removed.
export async function claimAdminInvitation(user: { id: string; email?: string | null | undefined }): Promise<void> {
  const email = user.email?.trim().toLowerCase();
  if (!email) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const open = await supabaseAdmin.from("admin_invitations").select("id").eq("email", email).is("used_at", null).maybeSingle();
  if (open.error) throw new Error(open.error.message);
  if (!open.data) return;
  const granted = await supabaseAdmin
    .from("user_roles")
    .upsert({ user_id: user.id, role: "admin", email }, { onConflict: "user_id,role", ignoreDuplicates: true });
  if (granted.error) throw new Error(granted.error.message);
  const used = await supabaseAdmin
    .from("admin_invitations")
    .update({ used_at: new Date().toISOString(), used_by: user.id })
    .eq("id", open.data.id);
  if (used.error) throw new Error(used.error.message);
}
