import { createFileRoute } from "@tanstack/react-router";

import { ServiceRequest } from "@/components/ServiceRequest";
import { ContentText, InfoCard, PageHero, Section, SectionHeading } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Church Services – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Divine Liturgy, prayer services, the service schedule, and requests for baptism, wedding and funeral services." },
      { property: "og:title", content: "Church Services – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "Divine Liturgy, prayer services, the service schedule, and requests for baptism, wedding and funeral services." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { t } = useI18n();
  const { schedules } = useSite();
  return (
    <>
      <PageHero title={t("services_title")} lead={t("services_lead")} />
      <Section>
        <SectionHeading>{t("services_schedule")}</SectionHeading>
        {schedules.length === 0 ? (
          <p className="text-center text-muted-foreground">{t("services_no_schedule")}</p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-lg border border-border bg-card shadow-soft md:block">
              <table className="w-full text-left">
                <thead className="bg-primary text-primary-foreground">
                  <tr>
                    {(["col_service", "col_day", "col_time", "col_notes"] as const).map((k) => (
                      <th key={k} scope="col" className="px-5 py-3 font-semibold">
                        {t(k)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((s) => (
                    <tr key={s.id} className="border-t border-border">
                      <th scope="row" className="px-5 py-4 font-display text-xl font-semibold text-primary">
                        {s.service_name}
                      </th>
                      <td className="px-5 py-4">{s.day_label}</td>
                      <td className="px-5 py-4">{s.time_label}</td>
                      <td className="px-5 py-4 text-muted-foreground">{s.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="grid gap-3 md:hidden">
              {schedules.map((s) => (
                <li key={s.id} className="rounded-lg border border-border border-l-4 border-l-gold bg-card p-4 shadow-soft">
                  <p className="font-display text-xl font-semibold text-primary">{s.service_name}</p>
                  <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[0.95rem]">
                    <dt className="font-semibold">{t("col_day")}</dt>
                    <dd>{s.day_label}</dd>
                    <dt className="font-semibold">{t("col_time")}</dt>
                    <dd>{s.time_label}</dd>
                  </dl>
                  {s.notes && <p className="mt-2 text-sm text-muted-foreground">{s.notes}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">{t("services_schedule_note")}</p>
      </Section>
      <div className="border-t border-border bg-secondary/60">
        <Section>
          <ServiceRequest />
        </Section>
      </div>
      <div className="border-t border-border">
        <Section className="grid gap-6 md:grid-cols-2">
          <InfoCard title={t("services_liturgy")}>
            <ContentText k="services_liturgy" />
          </InfoCard>
          <InfoCard title={t("services_prayer")}>
            <ContentText k="services_prayer" />
          </InfoCard>
          <InfoCard title={t("services_communion")}>
            <ContentText k="services_communion" />
          </InfoCard>
          <InfoCard title={t("services_education")}>
            <ContentText k="services_education" />
          </InfoCard>
          <InfoCard title={t("services_fasting")} className="md:col-span-2">
            <ContentText k="services_fasting" />
          </InfoCard>
        </Section>
      </div>
    </>
  );
}
