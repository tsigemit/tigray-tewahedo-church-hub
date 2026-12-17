import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { Field, FormError, FormShell, SuccessPanel, Trap } from "@/components/forms";
import { PageHero, Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { membershipSchema } from "@/lib/forms";
import { submitMembership } from "@/lib/forms.functions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/membership")({
  head: () => ({
    meta: [
      { title: "Membership Registration – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Apply to become a member of Tigray Orthodox Tewahdo Church." },
      { property: "og:title", content: "Membership Registration – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "Apply to become a member of Tigray Orthodox Tewahdo Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MembershipPage,
});

const empty = { full_name: "", email: "", phone: "", date_of_birth: "", application: "", website: "" };

function MembershipPage() {
  const { t } = useI18n();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const send = useServerFn(submitMembership);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (r) => {
      if (r.ok) setDone(true);
    },
  });
  const set = (k: keyof typeof empty) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (mutation.isPending) return;
    const parsed = membershipSchema.safeParse(form);
    if (!parsed.success) {
      const messages: Record<string, string> = {
        full_name: t("f_err_name"),
        email: t("f_err_email"),
        phone: t("f_err_phone"),
        date_of_birth: t("f_err_dob"),
        application: t("f_err_text"),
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
    mutation.mutate({ data: form });
  };

  return (
    <>
      <PageHero title={t("member_title")} lead={t("member_lead")} />
      <Section className="max-w-3xl">
        {done ? (
          <SuccessPanel
            message={t("f_success_member")}
            onAgain={() => {
              setForm(empty);
              setDone(false);
              mutation.reset();
            }}
          />
        ) : (
          <FormShell onSubmit={submit}>
            <Field label={t("f_name")} value={form.full_name} onChange={set("full_name")} error={errors["full_name"]} required autoComplete="name" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("f_email")} value={form.email} onChange={set("email")} error={errors["email"]} required type="email" autoComplete="email" />
              <Field label={t("f_phone")} value={form.phone} onChange={set("phone")} error={errors["phone"]} required type="tel" autoComplete="tel" maxLength={40} />
            </div>
            <div className="sm:max-w-xs">
              <Field label={t("f_dob")} value={form.date_of_birth} onChange={set("date_of_birth")} error={errors["date_of_birth"]} required type="date" autoComplete="bday" />
            </div>
            <Field label={t("f_application")} hint={t("f_application_hint")} value={form.application} onChange={set("application")} error={errors["application"]} required long />
            <Trap value={form.website} onChange={set("website")} />
            <FormError show={mutation.isError || mutation.data?.ok === false} />
            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? t("f_sending") : t("f_submit_member")}
            </Button>
          </FormShell>
        )}
      </Section>
    </>
  );
}
