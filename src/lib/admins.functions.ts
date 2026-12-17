import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { check } from "./admin.server";
import { adminEmailSchema, canRemoveAdmin } from "./admins";
import { assertCanManageAdmins } from "./admins.server";

// Every function here checks that the caller may manage administrators before using the service-role client.

export const getAdminTeam = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCanManageAdmins(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [admins, invitations] = await Promise.all([
      supabaseAdmin.from("user_roles").select("user_id, email, can_manage_admins, created_at").eq("role", "admin").order("created_at").order("id").limit(500),
      supabaseAdmin.from("admin_invitations").select("id, email, created_at").is("used_at", null).order("created_at").order("id").limit(500),
    ]);
    return { me: context.userId, admins: check(admins) ?? [], invitations: check(invitations) ?? [] };
  });

export const inviteAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => adminEmailSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertCanManageAdmins(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const existing = check(await supabaseAdmin.from("user_roles").select("id").eq("role", "admin").eq("email", data.email).limit(1));
    if ((existing ?? []).length > 0) return { ok: false, message: "This person is already an administrator." };

    const inserted = await supabaseAdmin.from("admin_invitations").insert({ email: data.email, invited_by: context.userId });
    // 23505: an open invitation for this address already exists; send the email again.
    if (inserted.error && inserted.error.code !== "23505") throw new Error(inserted.error.message);

    const { getRequest } = await import("@tanstack/react-start/server");
    const { IdentityError } = await import("@lovableapis/identity");
    const { getIdentity } = await import("./identity.server");
    try {
      await getIdentity().inviteUser({ email: data.email, origin: new URL(getRequest().url).origin });
      return { ok: true, message: `Invitation emailed to ${data.email}. They become an administrator when they sign in.` };
    } catch (error) {
      const reason = error instanceof IdentityError ? error.reason : undefined;
      if (reason === "EMAIL_ALREADY_EXISTS")
        return { ok: true, message: `${data.email} already has an account. They become an administrator the next time they sign in.` };
      console.error("admin invitation email failed", error instanceof Error ? error.message : error);
      if (error instanceof IdentityError && error.code === "INVALID_ARGUMENT") {
        // An address that cannot receive the invitation is not kept on the list.
        check(await supabaseAdmin.from("admin_invitations").delete().eq("email", data.email).is("used_at", null));
        return { ok: false, message: `${data.email} cannot receive email. Please check the address.` };
      }
      if (reason === "ORIGIN_NOT_PUBLISHED")
        return {
          ok: true,
          message: `${data.email} was added, but the invitation email can only be sent from the published website. Publish the website, open its administration area there and choose "Send email again".`,
        };
      return {
        ok: true,
        message: `${data.email} was added, but the invitation email could not be sent. Try "Send email again", or invite this address under More → Users in the Lovable project editor.`,
      };
    }
  });

export const cancelAdminInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanManageAdmins(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    check(await supabaseAdmin.from("admin_invitations").delete().eq("id", data.id).is("used_at", null));
    return { ok: true };
  });

export const removeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanManageAdmins(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const target = check(
      await supabaseAdmin.from("user_roles").select("user_id, can_manage_admins").eq("user_id", data.userId).eq("role", "admin").maybeSingle(),
    );
    if (!target) return { ok: true };
    if (!canRemoveAdmin(target, context.userId)) throw new Error("This administrator cannot be removed.");
    check(await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId).eq("role", "admin").eq("can_manage_admins", false));
    return { ok: true };
  });
