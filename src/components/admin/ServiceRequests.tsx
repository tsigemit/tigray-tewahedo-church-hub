import { useServerFn } from "@tanstack/react-start";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { deleteRow, reviewServiceRequest } from "@/lib/admin.functions";
import { SERVICE_REQUEST_STATUSES, type ServiceRequestStatus } from "@/lib/forms";

import { ConfirmDelete, Pill, useAdminAction, type AdminData } from "./shared";
import { Detail, Empty } from "./Submissions";

type Request = AdminData["requests"][number];

const STATUS_LABEL: Record<ServiceRequestStatus, string> = {
  new: "New",
  under_review: "Under review",
  contacted: "Contacted",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};
const TYPE_LABEL: Record<string, string> = {
  baptism: "Baptism request",
  wedding: "Wedding service request",
  funeral: "Funeral service request",
};
const FILTERS = [
  { id: "all", label: "All" },
  { id: "baptism", label: "Baptism" },
  { id: "wedding", label: "Wedding" },
  { id: "funeral", label: "Funeral" },
] as const;

function when(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso),
  );
}
function day(value: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}
function subject(r: Request) {
  if (r.service_type === "baptism") return `${r.child_first_name} ${r.child_last_name}`;
  if (r.service_type === "wedding") return `${r.groom_name} & ${r.bride_name}`;
  return r.deceased_name;
}

function RequestCard({ r }: { r: Request }) {
  const fieldId = useId();
  const current = SERVICE_REQUEST_STATUSES.find((s) => s === r.status) ?? "new";
  const [status, setStatus] = useState<ServiceRequestStatus>(current);
  const [notes, setNotes] = useState(r.admin_notes);
  const review = useAdminAction(useServerFn(reviewServiceRequest), "Request updated");
  const remove = useAdminAction(useServerFn(deleteRow), "Deleted");
  const changed = status !== current || notes !== r.admin_notes;
  const tone =
    current === "new"
      ? "gold"
      : current === "cancelled" || current === "completed"
        ? "muted"
        : "primary";
  return (
    <li className="rounded-lg border border-border bg-card p-5 shadow-soft">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-wide text-gold-deep uppercase">
            {TYPE_LABEL[r.service_type] ?? r.service_type}
          </p>
          <p className="font-display text-2xl font-semibold break-words text-primary">
            {subject(r)}
          </p>
          <p className="text-sm text-muted-foreground">Received {when(r.created_at)}</p>
        </div>
        <Pill tone={tone}>{STATUS_LABEL[current]}</Pill>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Detail label="Preferred date (requested, not confirmed)">{day(r.requested_date)}</Detail>
        {r.service_type === "baptism" && (
          <>
            <Detail label="Father">{r.father_name}</Detail>
            <Detail label="Mother">{r.mother_name}</Detail>
          </>
        )}
        {r.service_type === "funeral" && (
          <>
            <Detail label="Requested by">{r.requester_name}</Detail>
            <Detail label="Funeral location">{r.funeral_location}</Detail>
          </>
        )}
        <Detail label="Phone">{r.phone}</Detail>
        <Detail label="Email">{r.email}</Detail>
        <div className="sm:col-span-2">
          <Detail label="Additional information">{r.additional_info}</Detail>
        </div>
      </dl>
      <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-status`}>Status</Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus(SERVICE_REQUEST_STATUSES.find((s) => s === v) ?? "new")}
          >
            <SelectTrigger id={`${fieldId}-status`} className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_REQUEST_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-notes`}>Private notes for administrators</Label>
          <Textarea
            id={`${fieldId}-notes`}
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="bg-background text-base"
          />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={!changed || review.isPending}
          onClick={() => review.mutate({ id: r.id, status, admin_notes: notes })}
        >
          Save changes
        </Button>
        <ConfirmDelete
          what="this request"
          onConfirm={() => remove.mutate({ table: "service_requests", id: r.id })}
        />
      </div>
    </li>
  );
}

export function ServiceRequestsAdmin({ rows }: { rows: AdminData["requests"] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  if (rows.length === 0) return <Empty>No service requests yet.</Empty>;
  const shown = rows.filter((r) => filter === "all" || r.service_type === filter);
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Show requests for">
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label} (
            {f.id === "all" ? rows.length : rows.filter((r) => r.service_type === f.id).length})
          </Button>
        ))}
      </div>
      {shown.length === 0 ? (
        <Empty>No requests of this kind.</Empty>
      ) : (
        <ul className="space-y-4">
          {shown.map((r) => (
            <RequestCard key={r.id} r={r} />
          ))}
        </ul>
      )}
    </div>
  );
}
