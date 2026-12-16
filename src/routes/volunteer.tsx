import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { Field, FormError, FormShell, SuccessPanel, Trap } from "@/components/forms";
import { PageHero, Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { VOLUNTEER_INTERESTS, volunteerSchema } from "@/lib/forms";
import { submitVolunteer } from "@/lib/forms.functions";
import { useI18n, type DictKey } from "@/lib/i18n";

export const Route = createFileRoute("/volunteer")({
  head: () => ({
    meta: [
      { title: "Volunteer Registration – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Offer your time and skills in service to Tigray Orthodox Tewahdo Church and its community." },
      { property: "og:title", content: "Volunteer Registration – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "Offer your time and skills in service to Tigray Orthodox Tewahdo Church and its community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VolunteerPage,
});

type Interest = (typeof VOLUNTEER_INTERESTS)[number];
const empty = { full_name: "", email: "", phone: "", availability: "", skills: "", website: "" };

function VolunteerPage() {
  const { t } = useI18n();
  const [form, setForm] = useState(empty);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const send = useServerFn(submitVolunteer);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (r) => {
      if (r.ok) setDone(true);
    },
  });
  const set = (k: keyof typeof empty) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (mutation.isPending) return;
    const input = { ...form, interests };
    const parsed = volunteerSchema.safeParse(input);
    if (!parsed.success) {
      const messages: Record<string, string> = {
        full_name: t("f_err_name"),
        email: t("f_err_email"),
        interests: t("f_err_interests"),
        availability: t("f_err_text"),
      };
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]);
        next[k] = messages[k] ?? t("f_error");
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: input });
  };

  return (
    <>
      <PageHero title={t("volunteer_title")} lead={t("volunteer_lead")} />
      <Section className="max-w-3xl">
        {done ? (
          <SuccessPanel
            message={t("f_success_volunteer")}
            onAgain={() => {
              setForm(empty);
              setInterests([]);
              setDone(false);
              mutation.reset();
            }}
          />
        ) : (
          <FormShell onSubmit={submit}>
            <Field label={t("f_name")} value={form.full_name} onChange={set("full_name")} error={errors["full_name"]} required autoComplete="name" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("f_email")} value={form.email} onChange={set("email")} error={errors["email"]} required type="email" autoComplete="email" />
              <Field label={t("f_phone")} value={form.phone} onChange={set("phone")} type="tel" autoComplete="tel" maxLength={40} />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-base font-medium">
                {t("f_interests")}
                <span className="ml-1 text-sm font-normal text-muted-foreground">({t("f_required")})</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {VOLUNTEER_INTERESTS.map((i) => (
                  <label key={i} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border bg-background px-3 py-2">
                    <Checkbox
                      checked={interests.includes(i)}
                      onCheckedChange={(on) => setInterests((list) => (on === true ? [...list, i] : list.filter((x) => x !== i)))}
                    />
                    <span>{t(`int_${i}` as DictKey)}</span>
                  </label>
                ))}
              </div>
              {errors["interests"] && <p className="text-sm font-medium text-destructive">{errors["interests"]}</p>}
            </fieldset>
            <Field label={t("f_availability")} hint={t("f_availability_hint")} value={form.availability} onChange={set("availability")} error={errors["availability"]} required maxLength={500} />
            <Field label={t("f_skills")} value={form.skills} onChange={set("skills")} long maxLength={2000} />
            <Trap value={form.website} onChange={set("website")} />
            <FormError show={mutation.isError || mutation.data?.ok === false} />
            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? t("f_sending") : t("f_submit_volunteer")}
            </Button>
          </FormShell>
        )}
      </Section>
    </>
  );
}
