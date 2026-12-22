import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { ContentRow } from "../content";
import { resolveText } from "../form-texts";
import { LANGS, type DictKey, type Lang } from "./dictionaries";

export { LANGS, LANG_LABELS, type DictKey, type Lang } from "./dictionaries";

export const LANG_COOKIE = "site_lang";
// Shown to visitors who have not picked a language yet.
export const DEFAULT_LANG: Lang = "sv";

export function parseLang(value: unknown): Lang {
  return LANGS.find((l) => l === value) ?? DEFAULT_LANG;
}

type I18n = { lang: Lang; setLang: (lang: Lang) => void; t: (key: DictKey) => string };

const I18nContext = createContext<I18n | null>(null);

// `overrides` are the site_content rows; they carry the wording administrators changed.
export function LanguageProvider({
  initial,
  overrides,
  children,
}: {
  initial: Lang;
  overrides: readonly ContentRow[];
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initial);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setLangState(next);
  }, []);

  const value = useMemo<I18n>(
    () => ({ lang, setLang, t: (key) => resolveText(overrides, key, lang) }),
    [lang, setLang, overrides],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider");
  return ctx;
}

const DATE_LOCALE: Record<Lang, string> = { en: "en-GB", ti: "en-GB", sv: "sv-SE" };

// Event times are stored as wall-clock values in UTC (see AGENTS.md), so always format in UTC.
export function formatEventDate(iso: string, lang: Lang, allDay: boolean): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  if (allDay) return day;
  const time = new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
  return `${day}, ${time}`;
}

export function formatShortDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}
