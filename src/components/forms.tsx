import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useId, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  required?: boolean;
  hint?: string;
  type?: string;
  autoComplete?: string;
  long?: boolean;
  maxLength?: number;
};

export function Field({ label, value, onChange, error, required, hint, type, autoComplete, long, maxLength }: FieldProps) {
  const id = useId();
  const { t } = useI18n();
  const described = [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ");
  const common = {
    id,
    value,
    required: !!required,
    maxLength: maxLength ?? (long ? 3000 : 255),
    "aria-invalid": !!error,
    ...(described ? { "aria-describedby": described } : {}),
    className: "bg-card text-base",
  };
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-base">
        {label}
        {required && <span className="ml-1 text-sm font-normal text-muted-foreground">({t("f_required")})</span>}
      </Label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {long ? (
        <Textarea {...common} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input
          {...common}
          type={type ?? "text"}
          {...(autoComplete ? { autoComplete } : {})}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error && (
        <p id={`${id}-err`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// Hidden trap field: people never see it, automated senders fill it in.
export function Trap({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="absolute -left-[9999px]" aria-hidden="true">
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function FormShell({ children, onSubmit }: { children: ReactNode; onSubmit: () => void }) {
  const { t } = useI18n();
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="relative space-y-5 rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      {children}
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-deep" />
        <span>{t("f_privacy")}</span>
      </p>
    </form>
  );
}

export function SuccessPanel({ message, onAgain }: { message: string; onAgain: () => void }) {
  const { t } = useI18n();
  return (
    <div role="status" className="rounded-lg border border-gold bg-card p-8 text-center shadow-soft">
      <CheckCircle2 className="mx-auto size-12 text-gold-deep" />
      <h2 className="mt-4 text-3xl text-primary">{t("f_success_title")}</h2>
      <p className="mt-2">{message}</p>
      <Button variant="outline" className="mt-6" onClick={onAgain}>
        {t("f_again")}
      </Button>
    </div>
  );
}

export function FormError({ show }: { show: boolean }) {
  const { t } = useI18n();
  if (!show) return null;
  return (
    <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
      {t("f_error")}
    </p>
  );
}
