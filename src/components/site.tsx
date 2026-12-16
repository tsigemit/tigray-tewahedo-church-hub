import type { ReactNode } from "react";

import type { ContentKey } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { useContent } from "@/lib/use-site";
import { cn } from "@/lib/utils";

export function PageHero({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-burgundy-deep text-primary-foreground">
      <div className="pattern-cross absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <div className="mt-4 h-px w-24 bg-gold" aria-hidden="true" />
        <p className="mt-4 max-w-2xl text-lg text-primary-foreground/85">{lead}</p>
      </div>
    </section>
  );
}

export function SectionHeading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-8 text-center", className)}>
      <h2 className="text-3xl text-primary sm:text-4xl">{children}</h2>
      <div className="ornament-rule mx-auto mt-3 w-40" aria-hidden="true" />
    </div>
  );
}

export function Section({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16", className)}>{children}</section>;
}

// An editable text block. Unverified defaults carry a visible "Placeholder" mark.
export function ContentText({ k, className }: { k: ContentKey; className?: string }) {
  const c = useContent();
  const { t } = useI18n();
  const { text, isPlaceholder } = c(k);
  return (
    <div className={cn("space-y-3", className)}>
      {isPlaceholder && (
        <span className="inline-block rounded-sm border border-gold bg-accent/25 px-2 py-0.5 text-xs font-semibold tracking-wide text-accent-foreground uppercase">
          {t("placeholder_badge")}
        </span>
      )}
      {text.split(/\n+/).map((p, i) => (
        <p key={i} className={cn("whitespace-pre-line", isPlaceholder && "text-muted-foreground italic")}>
          {p}
        </p>
      ))}
    </div>
  );
}

export function InfoCard({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <article className={cn("rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8", className)}>
      <h2 className="text-2xl text-primary sm:text-3xl">{title}</h2>
      <div className="mt-2 mb-4 h-px w-16 bg-gold" aria-hidden="true" />
      {children}
    </article>
  );
}
