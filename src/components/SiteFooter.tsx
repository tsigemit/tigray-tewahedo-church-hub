import { Link } from "@tanstack/react-router";

import { CrossMark } from "@/components/CrossMark";
import { NAV } from "@/components/SiteHeader";
import { useI18n } from "@/lib/i18n";
import { useContent } from "@/lib/use-site";

export function SiteFooter() {
  const { t } = useI18n();
  const c = useContent();
  return (
    <footer className="relative isolate mt-8 bg-burgundy-deep text-primary-foreground">
      <div className="pattern-cross absolute inset-0 -z-10" aria-hidden="true" />
      <div className="h-1 bg-gold" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 text-gold">
            <CrossMark className="size-10 shrink-0" />
            <p className="font-display text-xl font-semibold text-primary-foreground">{t("brand")}</p>
          </div>
          <p className="mt-4 text-primary-foreground/80">{t("footer_tagline")}</p>
        </div>
        <div>
          <h2 className="text-xl text-gold">{t("footer_quick")}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-primary-foreground/85 underline-offset-4 hover:text-gold hover:underline">
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xl text-gold">{t("footer_contact")}</h2>
          <div className="mt-3 space-y-1 text-primary-foreground/85">
            <p className="whitespace-pre-line">{c("contact_address").text}</p>
            <p>{c("contact_phone").text}</p>
            <p className="break-words">{c("contact_email").text}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-primary-foreground/70 sm:px-6">
          <p>© {t("brand")}</p>
          <Link to="/admin" className="underline-offset-4 hover:text-gold hover:underline">
            {t("nav_admin")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
