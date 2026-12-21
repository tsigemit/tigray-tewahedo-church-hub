import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Droplets, Flower2, HeartHandshake } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Field, FormError, FormShell, SuccessPanel, Trap } from "@/components/forms";
import { SectionHeading } from "@/components/site";
import { Button } from "@/components/ui/button";
import { serviceRequestSchema, type ServiceType } from "@/lib/forms";
import { submitServiceRequest } from "@/lib/forms.functions";
import { useI18n, type DictKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const empty = {
  child_first_name: "",
  child_last_name: "",
  father_name: "",
  mother_name: "",
  groom_name: "",
  bride_name: "",
  requester_name: "",
  deceased_name: "",
  funeral_location: "",
  requested_date: "",
  phone: "",
  email: "",
  additional_info: "",
  website: "",
};
type Key = keyof typeof empty;
type FieldDef = {
  key: Key;
  label: DictKey;
  required?: true;
  wide?: true;
  long?: true;
  type?: string;
  hint?: DictKey;
  autoComplete?: string;
};

const SHARED: readonly FieldDef[] = [
  { key: "phone", label: "req_phone", required: true, type: "tel", autoComplete: "tel" },
  { key: "email", label: "f_email", type: "email", autoComplete: "email" },
  { key: "additional_info", label: "req_info", wide: true, long: true },
];

const SERVICES: readonly {
  id: ServiceType;
  icon: typeof Droplets;
  title: DictKey;
  desc: DictKey;
  form: DictKey;
  fields: readonly FieldDef[];
}[] = [
  {
    id: "baptism",
    icon: Droplets,
    title: "req_baptism",
    desc: "req_baptism_desc",
    form: "req_form_baptism",
    fields: [
      { key: "child_first_name", label: "req_child_first", required: true },
      { key: "child_last_name", label: "req_child_last", required: true },
      { key: "requested_date", label: "req_baptism_date", required: true, type: "date" },
      { key: "father_name", label: "req_father", required: true },
      { key: "mother_name", label: "req_mother", required: true },
    ],
  },
  {
    id: "wedding",
    icon: HeartHandshake,
    title: "req_wedding",
    desc: "req_wedding_desc",
    form: "req_form_wedding",
    fields: [
      { key: "groom_name", label: "req_groom", required: true },
      { key: "bride_name", label: "req_bride", required: true },
      { key: "requested_date", label: "req_wedding_date", required: true, type: "date" },
    ],
  },
  {
    id: "funeral",
    icon: Flower2,
    title: "req_funeral",
    desc: "req_funeral_desc",
    form: "req_form_funeral",
    fields: [
      { key: "requester_name", label: "req_requester", required: true, autoComplete: "name" },
      { key: "deceased_name", label: "req_deceased", required: true },
      { key: "requested_date", label: "req_funeral_date", required: true, type: "date" },
      { key: "funeral_location", label: "req_location", required: true, hint: "req_location_hint" },
    ],
  },
];

export function ServiceRequest() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<ServiceType | null>(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const send = useServerFn(submitServiceRequest);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (r) => {
      if (r.ok) setDone(true);
    },
  });
  const service = SERVICES.find((s) => s.id === selected);

  // Bring the form into view once a service is picked (the cards stack above it on phones).
  useEffect(() => {
    if (selected) formRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const choose = (id: ServiceType) => {
    setSelected(id);
    setErrors({});
    setDone(false);
    mutation.reset();
  };

  const submit = () => {
    if (mutation.isPending || !selected) return;
    const parsed = serviceRequestSchema.safeParse({ ...form, service_type: selected });
    if (!parsed.success) {
      const next: Partial<Record<Key, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]) as Key;
        next[k] =
          k === "phone"
            ? t("f_err_phone")
            : k === "email"
              ? t("f_err_email")
              : k === "requested_date"
                ? t("req_err_date")
                : t("req_err_required");
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  };

  return (
    <div id="request-a-service" className="scroll-mt-24">
      <SectionHeading className="mb-4">{t("req_title")}</SectionHeading>
      <p className="mx-auto mb-8 max-w-2xl text-center text-muted-foreground">{t("req_lead")}</p>
      <ul className="grid gap-4 md:grid-cols-3">
        {SERVICES.map((s) => {
          const active = s.id === selected;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => choose(s.id)}
                className={cn(
                  "grid h-full w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 rounded-lg border-2 bg-card p-5 text-left shadow-soft transition-colors",
                  active ? "border-gold" : "border-border hover:border-gold/60",
                )}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-gold">
                  <s.icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-2xl font-semibold text-primary">
                    {t(s.title)}
                  </span>
                  <span className="mt-1 block text-muted-foreground">{t(s.desc)}</span>
                </span>
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border",
                    active ? "border-gold bg-gold text-accent-foreground" : "border-border",
                  )}
                  aria-hidden="true"
                >
                  {active && <Check className="size-4" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {service && (
        <div ref={formRef} className="mx-auto mt-8 max-w-3xl scroll-mt-24">
          {done ? (
            <SuccessPanel
              message={t("req_success")}
              onAgain={() => {
                setForm(empty);
                setDone(false);
                mutation.reset();
              }}
            />
          ) : (
            <FormShell onSubmit={submit}>
              <div>
                <h3 className="text-2xl text-primary sm:text-3xl">{t(service.form)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t("req_date_note")}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {[...service.fields, ...SHARED].map((f) => (
                  <div key={f.key} className={cn("min-w-0", f.wide && "sm:col-span-2")}>
                    <Field
                      label={t(f.label)}
                      value={form[f.key]}
                      onChange={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))}
                      error={errors[f.key]}
                      required={f.required === true}
                      long={f.long === true}
                      {...(f.long ? { maxLength: 2000 } : {})}
                      {...(f.type ? { type: f.type } : {})}
                      {...(f.hint ? { hint: t(f.hint) } : {})}
                      {...(f.autoComplete ? { autoComplete: f.autoComplete } : {})}
                    />
                  </div>
                ))}
              </div>
              <Trap
                value={form.website}
                onChange={(v) => setForm((prev) => ({ ...prev, website: v }))}
              />
              <FormError show={mutation.isError || mutation.data?.ok === false} />
              <Button type="submit" size="lg" disabled={mutation.isPending}>
                {mutation.isPending ? t("f_sending") : t("req_submit")}
              </Button>
            </FormShell>
          )}
        </div>
      )}
    </div>
  );
}
