import type { ContentRow } from "./content";
import { DICTS, type DictKey, type Lang } from "./i18n/dictionaries";

// Wording on the church service request forms that administrators can change.
// Stored in site_content under "t_<dictionary key>"; an empty language keeps that language's built-in wording.
export const FORM_TEXT_GROUPS = [
  {
    title: "Request a Church Service section",
    keys: [
      "req_title",
      "req_lead",
      "req_baptism",
      "req_baptism_desc",
      "req_wedding",
      "req_wedding_desc",
      "req_funeral",
      "req_funeral_desc",
    ],
  },
  {
    title: "Baptism form",
    keys: [
      "req_form_baptism",
      "req_child_first",
      "req_child_last",
      "req_baptism_date",
      "req_father",
      "req_mother",
    ],
  },
  {
    title: "Wedding form",
    keys: ["req_form_wedding", "req_groom", "req_bride", "req_wedding_date"],
  },
  {
    title: "Funeral form",
    keys: [
      "req_form_funeral",
      "req_requester",
      "req_deceased",
      "req_funeral_date",
      "req_location",
      "req_location_hint",
    ],
  },
  {
    title: "Used on all three service forms",
    keys: [
      "req_date_note",
      "req_phone",
      "req_info",
      "req_submit",
      "req_success",
      "req_err_required",
      "req_err_date",
    ],
  },
  {
    title: "Shared with the membership, volunteer and contact forms",
    keys: [
      "f_email",
      "f_required",
      "f_privacy",
      "f_sending",
      "f_success_title",
      "f_again",
      "f_error",
      "f_err_phone",
      "f_err_email",
    ],
  },
] as const satisfies readonly { title: string; keys: readonly DictKey[] }[];

export type FormTextKey = (typeof FORM_TEXT_GROUPS)[number]["keys"][number];
export const FORM_TEXT_KEYS: readonly FormTextKey[] = FORM_TEXT_GROUPS.flatMap((g) => [...g.keys]);

export function formTextStorageKey(key: FormTextKey): string {
  return `t_${key}`;
}

export function builtInText(key: DictKey, lang: Lang): string {
  return DICTS[lang][key] ?? DICTS.en[key];
}

// The administrator's wording for this language, otherwise the built-in wording for this language.
export function resolveText(rows: readonly ContentRow[], key: DictKey, lang: Lang): string {
  const own = rows.find((r) => r.key === `t_${key}`)?.[`value_${lang}`].trim();
  return own || builtInText(key, lang);
}
