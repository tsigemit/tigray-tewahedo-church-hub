import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import {
  createEventImageUpload,
  deleteRow,
  getEventImageUrl,
  saveAnnouncement,
  saveContent,
  saveEvent,
  saveSchedule,
} from "@/lib/admin.functions";
import { CONTENT_KEYS, defaultContent, type ContentKey } from "@/lib/content";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/forms";
import { formatEventDate, formatShortDate, LANG_LABELS } from "@/lib/i18n";

import { ConfirmDelete, Pill, Row, TextField, useAdminAction, type AdminData } from "./shared";

const CATEGORY_LABEL: Record<EventCategory, string> = {
  celebration: "Religious celebration",
  gathering: "Church gathering",
  community: "Community activity",
};

function PublishSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3">
      <Switch id="published" checked={checked} onCheckedChange={onChange} />
      <Label htmlFor="published">Published (visible on the website)</Label>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button onClick={onClick}>
      <Plus className="size-4" />
      <span>{label}</span>
    </Button>
  );
}

// ---------- Announcements ----------
type AnnouncementForm = { id: string | null; title: string; body: string; published: boolean };

export function AnnouncementsAdmin({ rows }: { rows: AdminData["announcements"] }) {
  const [form, setForm] = useState<AnnouncementForm | null>(null);
  const save = useAdminAction(useServerFn(saveAnnouncement), "Announcement saved", () => setForm(null));
  const remove = useAdminAction(useServerFn(deleteRow), "Announcement deleted");
  return (
    <div className="space-y-4">
      <AddButton label="New announcement" onClick={() => setForm({ id: null, title: "", body: "", published: true })} />
      {rows.length === 0 && <p className="text-muted-foreground">No announcements yet.</p>}
      <ul className="space-y-3">
        {rows.map((a) => (
          <Row
            key={a.id}
            title={a.title}
            meta={
              <span className="flex flex-wrap items-center gap-2">
                {formatShortDate(a.published_at, "en")}
                <Pill tone={a.published ? "gold" : "muted"}>{a.published ? "Published" : "Hidden"}</Pill>
              </span>
            }
            actions={
              <>
                <Button variant="outline" size="sm" onClick={() => setForm({ id: a.id, title: a.title, body: a.body, published: a.published })}>
                  <Pencil className="size-4" />
                  <span>Edit</span>
                </Button>
                <ConfirmDelete what="this announcement" onConfirm={() => remove.mutate({ table: "announcements", id: a.id })} />
              </>
            }
          >
            {a.body && <p className="whitespace-pre-line text-muted-foreground">{a.body}</p>}
          </Row>
        ))}
      </ul>
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit announcement" : "New announcement"}</DialogTitle>
            <DialogDescription>Shown on the home page, newest first.</DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-4">
              <TextField label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
              <TextField label="Text" long value={form.body} onChange={(v) => setForm({ ...form, body: v })} />
              <PublishSwitch checked={form.published} onChange={(v) => setForm({ ...form, published: v })} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button disabled={save.isPending || !form?.title.trim()} onClick={() => form && save.mutate(form)}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Events ----------
type EventForm = {
  id: string | null;
  title: string;
  description: string;
  category: EventCategory;
  date: string;
  time: string;
  location: string;
  image_url: string | null;
  published: boolean;
};

const newEvent: EventForm = {
  id: null,
  title: "",
  description: "",
  category: "celebration",
  date: "",
  time: "",
  location: "",
  image_url: null,
  published: true,
};

export function EventsAdmin({ rows }: { rows: AdminData["events"] }) {
  const [form, setForm] = useState<EventForm | null>(null);
  const [uploading, setUploading] = useState(false);
  const save = useAdminAction(useServerFn(saveEvent), "Event saved", () => setForm(null));
  const remove = useAdminAction(useServerFn(deleteRow), "Event deleted");
  const ticket = useServerFn(createEventImageUpload);
  const link = useServerFn(getEventImageUrl);

  const upload = async (file: File) => {
    if (file.type !== "image/jpeg" && file.type !== "image/png" && file.type !== "image/webp") {
      toast.error("Please choose a JPG, PNG or WebP picture.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The picture must be smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const { path, token } = await ticket({ data: { type: file.type } });
      const { error } = await supabase.storage.from("event-images").uploadToSignedUrl(path, token, file);
      if (error) throw new Error(error.message);
      const { url } = await link({ data: { path } });
      setForm((f) => (f ? { ...f, image_url: url } : f));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The picture could not be uploaded.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <AddButton label="New event" onClick={() => setForm(newEvent)} />
      {rows.length === 0 && <p className="text-muted-foreground">No events yet.</p>}
      <ul className="space-y-3">
        {rows.map((e) => {
          const category = EVENT_CATEGORIES.find((c) => c === e.category) ?? "celebration";
          return (
            <Row
              key={e.id}
              title={e.title}
              meta={
                <span className="flex flex-wrap items-center gap-2">
                  {formatEventDate(e.starts_at, "en", e.all_day)}
                  <Pill tone="muted">{CATEGORY_LABEL[category]}</Pill>
                  <Pill tone={e.published ? "gold" : "muted"}>{e.published ? "Published" : "Hidden"}</Pill>
                </span>
              }
              actions={
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setForm({
                        id: e.id,
                        title: e.title,
                        description: e.description,
                        category,
                        date: e.starts_at.slice(0, 10),
                        time: e.all_day ? "" : e.starts_at.slice(11, 16),
                        location: e.location,
                        image_url: e.image_url,
                        published: e.published,
                      })
                    }
                  >
                    <Pencil className="size-4" />
                    <span>Edit</span>
                  </Button>
                  <ConfirmDelete what="this event" onConfirm={() => remove.mutate({ table: "events", id: e.id })} />
                </>
              }
            >
              {e.description && <p className="whitespace-pre-line text-muted-foreground">{e.description}</p>}
            </Row>
          );
        })}
      </ul>
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit event" : "New event"}</DialogTitle>
            <DialogDescription>Events appear on the home page and the Events page until the day after they take place.</DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-4">
              <TextField label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
              <div className="space-y-1.5">
                <Label htmlFor="event-category">Type</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: EVENT_CATEGORIES.find((c) => c === v) ?? "celebration" })}>
                  <SelectTrigger id="event-category" className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CATEGORY_LABEL[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Date" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} />
                <TextField label="Start time" type="time" hint="Leave empty for an all-day event." value={form.time} onChange={(v) => setForm({ ...form, time: v })} />
              </div>
              <TextField label="Place" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
              <TextField label="Description" long value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
              <div className="space-y-2">
                <Label htmlFor="event-image">Picture (optional)</Label>
                {form.image_url && <img src={form.image_url} alt="" className="aspect-[16/10] w-full rounded-md border border-border object-cover" />}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="event-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={(ev) => {
                      const file = ev.target.files?.[0];
                      if (file) void upload(file);
                      ev.target.value = "";
                    }}
                    className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-2 file:font-medium"
                  />
                  {form.image_url && (
                    <Button variant="outline" size="sm" onClick={() => setForm({ ...form, image_url: null })}>
                      Remove picture
                    </Button>
                  )}
                </div>
                {uploading && <p className="text-sm text-muted-foreground">Uploading…</p>}
              </div>
              <PublishSwitch checked={form.published} onChange={(v) => setForm({ ...form, published: v })} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button
              disabled={save.isPending || uploading || !form?.title.trim() || !form.date}
              onClick={() => form && save.mutate({ ...form, time: form.time || null })}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Service schedule ----------
type ScheduleForm = { id: string | null; service_name: string; day_label: string; time_label: string; notes: string; sort_order: number };

export function SchedulesAdmin({ rows }: { rows: AdminData["schedules"] }) {
  const [form, setForm] = useState<ScheduleForm | null>(null);
  const save = useAdminAction(useServerFn(saveSchedule), "Schedule saved", () => setForm(null));
  const remove = useAdminAction(useServerFn(deleteRow), "Schedule row deleted");
  const nextOrder = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;
  return (
    <div className="space-y-4">
      <AddButton
        label="New service time"
        onClick={() => setForm({ id: null, service_name: "", day_label: "", time_label: "", notes: "", sort_order: nextOrder })}
      />
      {rows.length === 0 && <p className="text-muted-foreground">No service times yet.</p>}
      <ul className="space-y-3">
        {rows.map((s) => (
          <Row
            key={s.id}
            title={s.service_name}
            meta={`${s.day_label || "—"} · ${s.time_label || "—"}${s.notes ? ` · ${s.notes}` : ""}`}
            actions={
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setForm({ id: s.id, service_name: s.service_name, day_label: s.day_label, time_label: s.time_label, notes: s.notes, sort_order: s.sort_order })
                  }
                >
                  <Pencil className="size-4" />
                  <span>Edit</span>
                </Button>
                <ConfirmDelete what="this service time" onConfirm={() => remove.mutate({ table: "service_schedules", id: s.id })} />
              </>
            }
          />
        ))}
      </ul>
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit service time" : "New service time"}</DialogTitle>
            <DialogDescription>Shown in the schedule on the Church Services page.</DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-4">
              <TextField label="Service" value={form.service_name} onChange={(v) => setForm({ ...form, service_name: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Day" hint="For example: Every Sunday" value={form.day_label} onChange={(v) => setForm({ ...form, day_label: v })} />
                <TextField label="Time" hint="For example: 06:00–10:00" value={form.time_label} onChange={(v) => setForm({ ...form, time_label: v })} />
              </div>
              <TextField label="Notes" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })} />
              <TextField
                label="Position in the list"
                type="number"
                value={String(form.sort_order)}
                onChange={(v) => setForm({ ...form, sort_order: Math.max(0, Math.min(9999, Math.round(Number(v) || 0))) })}
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button disabled={save.isPending || !form?.service_name.trim()} onClick={() => form && save.mutate(form)}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Website text ----------
type ContentForm = { key: ContentKey; label: string; long: boolean; value_en: string; value_ti: string; value_sv: string };

export function WebsiteTextAdmin({ rows }: { rows: AdminData["content"] }) {
  const [form, setForm] = useState<ContentForm | null>(null);
  const save = useAdminAction(useServerFn(saveContent), "Text saved", () => setForm(null));
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        Each block can be written in English, Tigrinya and Swedish. A language left empty shows the English text; if English is also empty, the
        placeholder is shown.
      </p>
      <ul className="space-y-3">
        {CONTENT_KEYS.map((c) => {
          const row = rows.find((r) => r.key === c.key);
          const filled = !!row && (row.value_en.trim() || row.value_ti.trim() || row.value_sv.trim());
          return (
            <Row
              key={c.key}
              title={c.label}
              meta={<Pill tone={filled ? "gold" : "muted"}>{filled ? "Edited" : "Default text"}</Pill>}
              actions={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setForm({
                      key: c.key,
                      label: c.label,
                      long: c.long,
                      value_en: row?.value_en ?? "",
                      value_ti: row?.value_ti ?? "",
                      value_sv: row?.value_sv ?? "",
                    })
                  }
                >
                  <Pencil className="size-4" />
                  <span>Edit</span>
                </Button>
              }
            >
              <p className="line-clamp-2 whitespace-pre-line text-muted-foreground">{row?.value_en.trim() || defaultContent(c.key, "en")}</p>
            </Row>
          );
        })}
      </ul>
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form?.label}</DialogTitle>
            <DialogDescription>Leave all three empty to go back to the default text.</DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-4">
              <TextField label={LANG_LABELS.en} lang="en" long={form.long} value={form.value_en} onChange={(v) => setForm({ ...form, value_en: v })} />
              <TextField label={`${LANG_LABELS.ti} (Tigrinya)`} lang="ti" long={form.long} value={form.value_ti} onChange={(v) => setForm({ ...form, value_ti: v })} />
              <TextField label={`${LANG_LABELS.sv} (Swedish)`} lang="sv" long={form.long} value={form.value_sv} onChange={(v) => setForm({ ...form, value_sv: v })} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button
              disabled={save.isPending}
              onClick={() => form && save.mutate({ key: form.key, value_en: form.value_en, value_ti: form.value_ti, value_sv: form.value_sv })}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
