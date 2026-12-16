import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useId, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { getAdminData } from "@/lib/admin.functions";

export type AdminData = Awaited<ReturnType<typeof getAdminData>>;
export const ADMIN_DATA_KEY = ["admin-data"] as const;

// Runs an admin change, then refreshes both the admin lists and the public pages.
export function useAdminAction<T>(fn: (opts: { data: T }) => Promise<unknown>, done: string, after?: () => void) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (data: T) => fn({ data }),
    onSuccess: async () => {
      toast.success(done);
      after?.();
      await queryClient.invalidateQueries({ queryKey: ADMIN_DATA_KEY });
      await router.invalidate();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "The change could not be saved.");
    },
  });
}

export function TextField({
  label,
  value,
  onChange,
  long,
  type,
  hint,
  lang,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  long?: boolean;
  type?: string;
  hint?: string;
  lang?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {long ? (
        <Textarea id={id} rows={4} value={value} lang={lang} onChange={(e) => onChange(e.target.value)} className="bg-card text-base" />
      ) : (
        <Input id={id} type={type ?? "text"} value={value} lang={lang} onChange={(e) => onChange(e.target.value)} className="bg-card text-base" />
      )}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ConfirmDelete({ what, onConfirm }: { what: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-destructive">
          <Trash2 className="size-4" />
          <span>Delete</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {what}?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Row({ title, meta, children, actions }: { title: string; meta?: ReactNode; children?: ReactNode; actions: ReactNode }) {
  return (
    <li className="rounded-lg border border-border bg-card p-4 shadow-soft">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold break-words text-primary">{title}</p>
          {meta && <div className="mt-0.5 text-sm text-muted-foreground">{meta}</div>}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </li>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone: "gold" | "muted" | "primary" }) {
  const cls =
    tone === "gold"
      ? "border-gold bg-accent/30 text-accent-foreground"
      : tone === "primary"
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-muted text-muted-foreground";
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}
