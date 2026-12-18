import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, HandHeart, Mail, Users } from "lucide-react";

import interiorImage from "@/assets/church-interior.jpg.asset.json";
import crossImage from "@/assets/processional-cross.jpg.asset.json";
import heroImage from "@/assets/saint-george-icon.jpg.asset.json";
import { EventCard } from "@/components/EventCard";
import { ContentText, Section, SectionHeading } from "@/components/site";
import { Button } from "@/components/ui/button";
import { formatShortDate, useI18n } from "@/lib/i18n";
import { useContent, useSite } from "@/lib/use-site";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tigray Orthodox Tewahdo Church – Welcome" },
      {
        name: "description",
        content:
          "Welcome to Tigray Orthodox Tewahdo Church. Announcements, upcoming events, services and membership.",
      },
      { property: "og:title", content: "Tigray Orthodox Tewahdo Church – Welcome" },
      {
        property: "og:description",
        content:
          "Welcome to Tigray Orthodox Tewahdo Church. Announcements, upcoming events, services and membership.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t, lang } = useI18n();
  const c = useContent();
  const { announcements, events } = useSite();
  const quick = [
    { to: "/services", icon: BookOpen, title: t("nav_services"), text: t("home_quick_services") },
    { to: "/membership", icon: Users, title: t("nav_membership"), text: t("home_quick_member") },
    {
      to: "/volunteer",
      icon: HandHeart,
      title: t("nav_volunteer"),
      text: t("home_quick_volunteer"),
    },
    { to: "/contact", icon: Mail, title: t("nav_contact"), text: t("home_quick_contact") },
  ] as const;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-burgundy-deep text-primary-foreground">
        <img
          src={interiorImage.url}
          alt=""
          fetchPriority="high"
          width={1517}
          height={934}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          className="absolute inset-0 -z-10 bg-burgundy-deep/75 md:bg-transparent md:bg-linear-to-r md:from-burgundy-deep/95 md:via-burgundy-deep/75 md:to-burgundy-deep/35"
          aria-hidden="true"
        />
        <div className="mx-auto grid min-h-[34rem] max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:min-h-[40rem] md:max-w-none md:grid-cols-[minmax(0,1fr)_auto] md:py-14 md:pl-[max(1.5rem,calc((100vw_-_72rem)_/_2_+_1.5rem))]">
          <div>
            <p className="text-sm font-semibold tracking-[0.25em] text-gold uppercase">
              {t("home_eyebrow")}
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl sm:text-5xl md:text-6xl">
              {c("home_welcome_title").text}
            </h1>
            <div className="mt-6 h-px w-28 bg-gold" aria-hidden="true" />
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/90 sm:text-xl">
              {c("home_welcome_text").text}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gold text-accent-foreground hover:bg-gold/90">
                <Link to="/services">{t("home_cta_services")}</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/membership">{t("home_cta_member")}</Link>
              </Button>
            </div>
          </div>
          <img
            src={heroImage.url}
            alt=""
            width={488}
            height={626}
            className="mx-auto h-auto w-full max-w-xs rounded-lg border-4 border-gold shadow-soft md:w-[18rem] md:max-w-none lg:w-[24rem]"
          />
        </div>
      </section>

      <Section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-3xl text-primary sm:text-4xl">{t("home_intro_title")}</h2>
          <div className="mt-3 mb-5 h-px w-20 bg-gold" aria-hidden="true" />
          <ContentText k="home_intro" />
          <Button asChild variant="link" className="mt-4 h-auto p-0 text-base text-primary">
            <Link to="/about">
              {t("home_learn_more")} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="aspect-[4/3] overflow-hidden rounded-lg border-4 border-card shadow-soft outline outline-1 outline-gold">
          <img
            src={crossImage.url}
            alt=""
            loading="lazy"
            width={1200}
            height={900}
            className="size-full object-cover"
          />
        </div>
      </Section>

      <div className="border-y border-border bg-secondary/60">
        <Section>
          <SectionHeading>{t("home_quick_title")}</SectionHeading>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quick.map((q) => (
              <li key={q.to}>
                <Link
                  to={q.to}
                  className="group flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-soft transition-colors hover:border-gold"
                >
                  <span className="grid size-12 place-items-center rounded-full bg-primary text-gold">
                    <q.icon className="size-6" />
                  </span>
                  <span className="mt-4 font-display text-2xl font-semibold text-primary">
                    {q.title}
                  </span>
                  <span className="mt-1 text-[0.95rem] text-muted-foreground">{q.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section>
        <SectionHeading>{t("home_announcements")}</SectionHeading>
        {announcements.length === 0 ? (
          <p className="text-center text-muted-foreground">{t("home_no_announcements")}</p>
        ) : (
          <ul className="mx-auto grid max-w-4xl gap-4">
            {announcements.slice(0, 4).map((a) => (
              <li
                key={a.id}
                className="rounded-lg border border-border border-l-4 border-l-gold bg-card p-5 shadow-soft"
              >
                <p className="text-sm font-medium text-gold-deep">
                  {formatShortDate(a.published_at, lang)}
                </p>
                <h3 className="mt-1 text-2xl text-primary">{a.title}</h3>
                {a.body && (
                  <p className="mt-2 whitespace-pre-line text-muted-foreground">{a.body}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="border-t border-border bg-secondary/60">
        <Section>
          <SectionHeading>{t("home_events")}</SectionHeading>
          {events.length === 0 ? (
            <p className="text-center text-muted-foreground">{t("home_no_events")}</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 3).map((e) => (
                <li key={e.id}>
                  <EventCard event={e} />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 text-center">
            <Button asChild variant="outline" size="lg">
              <Link to="/events">{t("home_all_events")}</Link>
            </Button>
          </div>
        </Section>
      </div>
    </>
  );
}
