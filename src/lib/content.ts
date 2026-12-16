import type { DictKey, Lang } from "./i18n/dictionaries";
import { DICTS } from "./i18n/dictionaries";

// Text blocks administrators can edit. The default for each is the "c_<key>" dictionary entry.
export const CONTENT_KEYS = [
  { key: "home_welcome_title", label: "Home – welcome heading", long: false },
  { key: "home_welcome_text", label: "Home – welcome message", long: true },
  { key: "home_intro", label: "Home – church introduction", long: true },
  { key: "about_history", label: "About – church history", long: true },
  { key: "about_mission", label: "About – mission", long: true },
  { key: "about_vision", label: "About – vision", long: true },
  { key: "about_beliefs", label: "About – faith and beliefs", long: true },
  { key: "about_leadership", label: "About – church leadership", long: true },
  { key: "about_community", label: "About – community", long: true },
  { key: "services_liturgy", label: "Services – Divine Liturgy", long: true },
  { key: "services_prayer", label: "Services – prayer services", long: true },
  { key: "services_communion", label: "Services – Holy Communion", long: true },
  { key: "services_education", label: "Services – religious education", long: true },
  { key: "services_fasting", label: "Services – fasting and celebrations", long: true },
  { key: "contact_address", label: "Contact – address and location", long: true },
  { key: "contact_phone", label: "Contact – phone", long: false },
  { key: "contact_email", label: "Contact – email", long: false },
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number]["key"];
export type ContentRow = { key: string; value_en: string; value_ti: string; value_sv: string };

export function defaultContent(key: ContentKey, lang: Lang): string {
  return DICTS[lang][`c_${key}` as DictKey];
}

// Order: the administrator's text in this language, then their English text, then the default.
export function resolveContent(
  rows: ContentRow[],
  key: ContentKey,
  lang: Lang,
): { text: string; isPlaceholder: boolean } {
  const row = rows.find((r) => r.key === key);
  const own = row ? row[`value_${lang}`].trim() : "";
  if (own) return { text: own, isPlaceholder: false };
  const english = row ? row.value_en.trim() : "";
  if (english) return { text: english, isPlaceholder: false };
  const text = defaultContent(key, lang);
  return { text, isPlaceholder: !key.startsWith("home_welcome") };
}
