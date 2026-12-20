import { Link } from "@tanstack/react-router";
import { Globe, Menu } from "lucide-react";
import { useState } from "react";

import { CrossMark } from "@/components/CrossMark";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LANGS, LANG_LABELS, parseLang, useI18n, type DictKey } from "@/lib/i18n";

export const NAV = [
  { to: "/", key: "nav_home" },
  { to: "/about", key: "nav_about" },
  { to: "/services", key: "nav_services" },
  { to: "/events", key: "nav_events" },
  { to: "/membership", key: "nav_membership" },
  { to: "/volunteer", key: "nav_volunteer" },
  { to: "/contact", key: "nav_contact" },
] as const satisfies readonly { to: string; key: DictKey }[];

function LanguageSelect() {
  const { lang, setLang, t } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="min-h-10 gap-2 px-2.5 min-[400px]:px-3" aria-label={t("language")}>
          <Globe className="size-4" />
          <span className="max-[359px]:hidden">{LANG_LABELS[lang]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(parseLang(v))}>
          {LANGS.map((l) => (
            <DropdownMenuRadioItem key={l} value={l}>
              {LANG_LABELS[l]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="h-1 bg-linear-to-r from-primary via-gold to-primary" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2 min-[400px]:gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-gold min-[400px]:size-11">
            <CrossMark className="size-6 min-[400px]:size-8" />
          </span>
          <span className="min-w-0 font-display text-[0.95rem] leading-tight min-[400px]:text-lg font-semibold text-primary sm:text-xl">
            {t("brand")}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="hidden items-center xl:flex" aria-label={t("nav_menu")}>
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-md px-2.5 py-2 text-[0.95rem] font-medium text-foreground/80 transition-colors hover:text-primary data-[status=active]:text-primary data-[status=active]:underline data-[status=active]:decoration-gold data-[status=active]:decoration-2 data-[status=active]:underline-offset-8"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
          <LanguageSelect />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="min-h-10 min-w-10 xl:hidden" aria-label={t("nav_menu")}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background">
              <SheetTitle className="px-4 pt-4 font-display text-xl text-primary">{t("nav_menu")}</SheetTitle>
              <nav className="flex flex-col px-2 pb-6" aria-label={t("nav_menu")}>
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: item.to === "/" }}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-lg font-medium text-foreground/85 hover:bg-secondary data-[status=active]:bg-secondary data-[status=active]:text-primary"
                  >
                    {t(item.key)}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
