import { z } from "zod";

// Client-safe rules for managing administrators.
export const adminEmailSchema = z.object({ email: z.string().trim().toLowerCase().max(255).email() });

type AdminRow = { user_id: string; can_manage_admins: boolean };

// The person who manages administrators can never be removed, and nobody removes themselves.
export function canRemoveAdmin(target: AdminRow, callerId: string): boolean {
  return target.user_id !== callerId && !target.can_manage_admins;
}
