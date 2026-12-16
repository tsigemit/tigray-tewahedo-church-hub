import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";

import { Field, FormError, FormShell, SuccessPanel, Trap } from "@/components/forms";
import { ContentText, PageHero, Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { contactSchema } from "@/lib/forms";
import { submitContact } from "@/lib/forms.functions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Contact information, location and a contact form for Tigray Orthodox Tewahdo Church." },
      { property: "og:title", content: "Contact Us – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "Contact information, location and a contact form for Tigray Orthodox Tewahdo Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const empty = { name: "", email: "", subject: "", message: "", website: "" };

function ContactPage() {
  const { t } = useI18n();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const send = useServerFn(submitContact);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (r) => {
      if (r.ok) setDone(true);
    },
  });
  const set = (k: keyof typeof empty) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (mutation.isPending) return;
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const messages: Record<string, string> = {
        name: t("f_err_name"),
        email: t("f_err_email"),
        message: t("f_err_text"),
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

  const info = [
    { icon: MapPin, title: t("contact_address"), k: "contact_address" },
    { icon: Phone, title: t("contact_phone"), k: "contact_phone" },
    { icon: Mail, title: t("contact_email"), k: "contact_email" },
  ] as const;

  return (
    <>
      <PageHero title={t("contact_title")} lead={t("contact_lead")} />
      <Section className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <h2 className="text-3xl text-primary">{t("contact_info")}</h2>
          <div className="mt-3 mb-6 h-px w-20 bg-gold" aria-hidden="true" />
          <ul className="space-y-4">
            {info.map((i) => (
              <li key={i.k} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-lg border border-border bg-card p-5 shadow-soft">
                <span className="grid size-11 place-items-center rounded-full bg-primary text-gold">
                  <i.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl text-primary">{i.title}</h3>
                  <ContentText k={i.k} className="mt-1 break-words" />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl text-primary">{t("contact_form")}</h2>
          <div className="mt-3 mb-6 h-px w-20 bg-gold" aria-hidden="true" />
          {done ? (
            <SuccessPanel
              message={t("f_success_contact")}
              onAgain={() => {
                setForm(empty);
                setDone(false);
                mutation.reset();
              }}
            />
          ) : (
            <FormShell onSubmit={submit}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("f_name")} value={form.name} onChange={set("name")} error={errors["name"]} required autoComplete="name" />
                <Field label={t("f_email")} value={form.email} onChange={set("email")} error={errors["email"]} required type="email" autoComplete="email" />
              </div>
              <Field label={t("f_subject")} value={form.subject} onChange={set("subject")} maxLength={200} />
              <Field label={t("f_message")} value={form.message} onChange={set("message")} error={errors["message"]} required long />
              <Trap value={form.website} onChange={set("website")} />
              <FormError show={mutation.isError || mutation.data?.ok === false} />
              <Button type="submit" size="lg" disabled={mutation.isPending}>
                {mutation.isPending ? t("f_sending") : t("f_submit_contact")}
              </Button>
            </FormShell>
          )}
        </div>
      </Section>
    </>
  );
}
