import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { categoryKey, EventCard } from "@/components/EventCard";
import { PageHero, Section } from "@/components/site";
import { EVENT_CATEGORIES } from "@/lib/forms";
import { useI18n } from "@/lib/i18n";
import { useSite } from "@/lib/use-site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/events")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Events and Activities – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Upcoming religious celebrations, church gatherings and community activities." },
      { property: "og:title", content: "Events and Activities – Tigray Orthodox Tewahdo Church" },
      { property: "og:description", content: "Upcoming religious celebrations, church gatherings and community activities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventsPage,
});

const chip =
  "rounded-full border border-border bg-card px-4 py-2 text-[0.95rem] font-medium transition-colors hover:border-gold";

function EventsPage() {
  const { t } = useI18n();
  const { events } = useSite();
  const { category } = Route.useSearch();
  const active = EVENT_CATEGORIES.find((c) => c === category);
  const shown = active ? events.filter((e) => e.category === active) : events;
  return (
    <>
      <PageHero title={t("events_title")} lead={t("events_lead")} />
      <Section>
        <div className="mb-8 flex flex-wrap gap-2">
          <Link to="/events" className={cn(chip, !active && "border-primary bg-primary text-primary-foreground")}>
            {t("events_all")}
          </Link>
          {EVENT_CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/events"
              search={{ category: c }}
              className={cn(chip, active === c && "border-primary bg-primary text-primary-foreground")}
            >
              {t(categoryKey(c))}
            </Link>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">{t("events_empty")}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
