import { useServerFn } from "@tanstack/react-start";
import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { deleteRow, reviewSubmission } from "@/lib/admin.functions";
import { SUBMISSION_STATUSES } from "@/lib/forms";
import { DICTS } from "@/lib/i18n/dictionaries";
import type { DictKey } from "@/lib/i18n";

import { ConfirmDelete, Pill, useAdminAction, type AdminData } from "./shared";

type Status = (typeof SUBMISSION_STATUSES)[number];
type Table = "membership_applications" | "volunteer_applications" | "contact_messages";
const STATUS_LABEL: Record<Status, string> = { pending: "Waiting for review", approved: "Approved", declined: "Declined", handled: "Handled" };

function when(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

function birthDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="break-words whitespace-pre-line">{children || "—"}</dd>
    </div>
  );
}

function ReviewCard({
  table,
  what,
  id,
  title,
  createdAt,
  status,
  notes,
  options,
  children,
}: {
  table: Table;
  what: string;
  id: string;
  title: string;
  createdAt: string;
  status: string;
  notes: string;
  options: readonly Status[];
  children: ReactNode;
}) {
  const fieldId = useId();
  const current = SUBMISSION_STATUSES.find((s) => s === status) ?? "pending";
  const [nextStatus, setNextStatus] = useState<Status>(current);
  const [nextNotes, setNextNotes] = useState(notes);
  const review = useAdminAction(useServerFn(reviewSubmission), "Review saved");
  const remove = useAdminAction(useServerFn(deleteRow), "Deleted");
  const changed = nextStatus !== current || nextNotes !== notes;
  return (
    <li className="rounded-lg border border-border bg-card p-5 shadow-soft">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold break-words text-primary">{title}</p>
          <p className="text-sm text-muted-foreground">Received {when(createdAt)}</p>
        </div>
        <Pill tone={current === "pending" ? "gold" : current === "declined" ? "muted" : "primary"}>{STATUS_LABEL[current]}</Pill>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">{children}</dl>
      <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-status`}>Status</Label>
          <Select value={nextStatus} onValueChange={(v) => setNextStatus(SUBMISSION_STATUSES.find((s) => s === v) ?? "pending")}>
            <SelectTrigger id={`${fieldId}-status`} className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-notes`}>Private notes for administrators</Label>
          <Textarea id={`${fieldId}-notes`} rows={2} value={nextNotes} onChange={(e) => setNextNotes(e.target.value)} className="bg-background text-base" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" disabled={!changed || review.isPending} onClick={() => review.mutate({ table, id, status: nextStatus, admin_notes: nextNotes })}>
          Save review
        </Button>
        <ConfirmDelete what={what} onConfirm={() => remove.mutate({ table, id })} />
      </div>
    </li>
  );
}

const APPLICATION_OPTIONS = ["pending", "approved", "declined"] as const;
const MESSAGE_OPTIONS = ["pending", "handled"] as const;

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">{children}</p>;
}

export function MembershipAdmin({ rows }: { rows: AdminData["membership"] }) {
  if (rows.length === 0) return <Empty>No membership applications yet.</Empty>;
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <ReviewCard key={r.id} table="membership_applications" what="this application" id={r.id} title={r.full_name} createdAt={r.created_at} status={r.status} notes={r.admin_notes} options={APPLICATION_OPTIONS}>
          <Detail label="Email">{r.email}</Detail>
          <Detail label="Phone">{r.phone}</Detail>
          <Detail label="Date of birth">{birthDate(r.date_of_birth)}</Detail>
          {r.application && (
            <div className="sm:col-span-2">
              <Detail label="Membership application">{r.application}</Detail>
            </div>
          )}
        </ReviewCard>
      ))}
    </ul>
  );
}

export function VolunteerAdmin({ rows }: { rows: AdminData["volunteer"] }) {
  if (rows.length === 0) return <Empty>No volunteer applications yet.</Empty>;
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <ReviewCard key={r.id} table="volunteer_applications" what="this application" id={r.id} title={r.full_name} createdAt={r.created_at} status={r.status} notes={r.admin_notes} options={APPLICATION_OPTIONS}>
          <Detail label="Email">{r.email}</Detail>
          <Detail label="Phone">{r.phone}</Detail>
          <Detail label="Areas of interest">{r.interests.map((i) => DICTS.en[`int_${i}` as DictKey] ?? i).join(", ")}</Detail>
          <Detail label="Availability">{r.availability}</Detail>
          <div className="sm:col-span-2">
            <Detail label="Skills and experience">{r.skills}</Detail>
          </div>
        </ReviewCard>
      ))}
    </ul>
  );
}

export function MessagesAdmin({ rows }: { rows: AdminData["contact"] }) {
  if (rows.length === 0) return <Empty>No messages yet.</Empty>;
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <ReviewCard key={r.id} table="contact_messages" what="this message" id={r.id} title={r.name} createdAt={r.created_at} status={r.status} notes={r.admin_notes} options={MESSAGE_OPTIONS}>
          <Detail label="Email">{r.email}</Detail>
          <Detail label="Subject">{r.subject}</Detail>
          <div className="sm:col-span-2">
            <Detail label="Message">{r.message}</Detail>
          </div>
        </ReviewCard>
      ))}
    </ul>
  );
}
