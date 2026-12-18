import { CalendarDays, MapPin } from "lucide-react";

import gathering from "@/assets/church-gathering.jpg.asset.json";
import { useI18n, formatEventDate, type DictKey } from "@/lib/i18n";
import { imageCredit } from "@/lib/image-credits";

export type SiteEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  starts_at: string;
  all_day: boolean;
  location: string;
  image_url: string | null;
};

export function categoryKey(category: string): DictKey {
  return category === "gathering" ? "cat_gathering" : category === "community" ? "cat_community" : "cat_celebration";
}

export function EventCard({ event }: { event: SiteEvent }) {
  const { t, lang } = useI18n();
  const credit = imageCredit(event.image_url);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      <div className="relative aspect-[16/10] bg-muted">
        <img
          src={event.image_url ?? gathering.url}
          alt=""
          loading="lazy"
          width={1200}
          height={750}
          className="size-full object-cover"
        />
        {credit && (
          <a
            href={credit.href}
            target="_blank"
            rel="noreferrer"
            className="absolute right-0 bottom-0 rounded-tl-sm bg-burgundy-deep/75 px-1.5 py-0.5 text-[0.65rem] leading-tight text-primary-foreground/90 hover:underline"
          >
            {credit.text}
          </a>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wider text-gold-deep uppercase">{t(categoryKey(event.category))}</p>
        <h3 className="mt-1 text-2xl text-primary">{event.title}</h3>
        <p className="mt-3 flex items-start gap-2 text-[0.95rem] font-medium">
          <CalendarDays className="mt-1 size-4 shrink-0 text-gold-deep" />
          <span>{formatEventDate(event.starts_at, lang, event.all_day)}</span>
        </p>
        {event.location && (
          <p className="mt-1 flex items-start gap-2 text-[0.95rem] text-muted-foreground">
            <MapPin className="mt-1 size-4 shrink-0 text-gold-deep" />
            <span>{event.location}</span>
          </p>
        )}
        {event.description && (
          <p className="mt-3 text-[0.95rem] whitespace-pre-line text-muted-foreground">{event.description}</p>
        )}
      </div>
    </article>
  );
}
