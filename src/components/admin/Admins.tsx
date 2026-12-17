import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cancelAdminInvitation, getAdminTeam, inviteAdmin, removeAdmin } from "@/lib/admins.functions";
import { adminEmailSchema, canRemoveAdmin } from "@/lib/admins";

import { ConfirmDelete, Pill, Row, TextField } from "./shared";

const TEAM_KEY = ["admin-team"] as const;

function day(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(iso));
}

export function AdminsAdmin() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const team = useQuery({ queryKey: TEAM_KEY, queryFn: useServerFn(getAdminTeam), retry: false });
  const refresh = () => queryClient.invalidateQueries({ queryKey: TEAM_KEY });
  const failed = (error: unknown) => toast.error(error instanceof Error ? error.message : "The change could not be saved.");

  const inviteFn = useServerFn(inviteAdmin);
  const invite = useMutation({
    mutationFn: (address: string) => inviteFn({ data: { email: address } }),
    onSuccess: async (result) => {
      if (result.ok) {
        toast.success(result.message, { duration: 12000 });
        setEmail("");
      } else toast.error(result.message);
      await refresh();
    },
    onError: failed,
  });
  const cancelFn = useServerFn(cancelAdminInvitation);
  const cancel = useMutation({
    mutationFn: (id: string) => cancelFn({ data: { id } }),
    onSuccess: async () => {
      toast.success("Invitation cancelled");
      await refresh();
    },
    onError: failed,
  });
  const removeFn = useServerFn(removeAdmin);
  const remove = useMutation({
    mutationFn: (userId: string) => removeFn({ data: { userId } }),
    onSuccess: async () => {
      toast.success("Administrator removed");
      await refresh();
    },
    onError: failed,
  });

  if (team.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (team.isError)
    return (
      <p role="alert" className="font-medium text-destructive">
        The administrators could not be loaded. Please reload the page.
      </p>
    );

  const valid = adminEmailSchema.safeParse({ email }).success;
  return (
    <div className="space-y-8">
      <form
        className="rounded-lg border border-border bg-card p-5 shadow-soft"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !invite.isPending) invite.mutate(email);
        }}
      >
        <h2 className="text-2xl text-primary">Add an administrator</h2>
        <p className="mt-1 text-muted-foreground">
          The person receives an email with a link to create their account. Once they sign in with this email address they can use the whole
          administration area, including private applications. Only you can add or remove administrators.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <TextField label="Email address of the new administrator" type="email" value={email} onChange={setEmail} />
          <Button type="submit" disabled={!valid || invite.isPending}>
            <UserPlus className="size-4" />
            <span>{invite.isPending ? "Adding…" : "Add administrator"}</span>
          </Button>
        </div>
      </form>

      <section>
        <h2 className="text-2xl text-primary">Invited, not signed in yet</h2>
        {team.data.invitations.length === 0 ? (
          <p className="mt-2 text-muted-foreground">No open invitations.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {team.data.invitations.map((i) => (
              <Row
                key={i.id}
                title={i.email}
                meta={`Invited ${day(i.created_at)}`}
                actions={
                  <>
                    <Button variant="outline" size="sm" disabled={invite.isPending} onClick={() => invite.mutate(i.email)}>
                      <Mail className="size-4" />
                      <span>Send email again</span>
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive" disabled={cancel.isPending} onClick={() => cancel.mutate(i.id)}>
                      Cancel invitation
                    </Button>
                  </>
                }
              />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-2xl text-primary">Administrators</h2>
        <ul className="mt-3 space-y-3">
          {team.data.admins.map((a) => (
            <Row
              key={a.user_id}
              title={a.email ?? "Administrator"}
              meta={`Administrator since ${day(a.created_at)}`}
              actions={
                a.can_manage_admins ? (
                  <Pill tone="primary">Main administrator</Pill>
                ) : canRemoveAdmin(a, team.data.me) ? (
                  <ConfirmDelete what={`administrator access for ${a.email ?? "this person"}`} onConfirm={() => remove.mutate(a.user_id)} />
                ) : null
              }
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
