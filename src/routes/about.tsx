import { createFileRoute } from "@tanstack/react-router";

import crossImage from "@/assets/processional-cross.jpg.asset.json";
import { ContentText, InfoCard, PageHero, Section } from "@/components/site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Our Church – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "The history, mission, vision, faith and leadership of Tigray Orthodox Tewahdo Church." },
      { property: "og:title", content: "About Our Church – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "The history, mission, vision, faith and leadership of Tigray Orthodox Tewahdo Church." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero title={t("about_title")} lead={t("about_lead")} />
      <Section className="grid gap-6 lg:grid-cols-3">
        <InfoCard title={t("about_history")} className="lg:col-span-2">
          <ContentText k="about_history" />
        </InfoCard>
        <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border shadow-soft lg:aspect-auto">
          <img src={crossImage.url} alt="" width={1200} height={900} className="size-full object-cover" />
        </div>
        <InfoCard title={t("about_mission")}>
          <ContentText k="about_mission" />
        </InfoCard>
        <InfoCard title={t("about_vision")}>
          <ContentText k="about_vision" />
        </InfoCard>
        <InfoCard title={t("about_beliefs")}>
          <ContentText k="about_beliefs" />
        </InfoCard>
        <InfoCard title={t("about_leadership")} className="lg:col-span-2">
          <ContentText k="about_leadership" />
        </InfoCard>
        <InfoCard title={t("about_community")}>
          <ContentText k="about_community" />
        </InfoCard>
      </Section>
    </>
  );
}
