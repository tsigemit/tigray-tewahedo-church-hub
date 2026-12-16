import { getRouteApi } from "@tanstack/react-router";

import { resolveContent, type ContentKey } from "./content";
import { useI18n } from "./i18n";

const rootApi = getRouteApi("__root__");

// Public site data loaded once by the root route (see AGENTS.md).
export function useSite() {
  return rootApi.useLoaderData();
}

export function useContent() {
  const { content } = useSite();
  const { lang } = useI18n();
  return (key: ContentKey) => resolveContent(content, key, lang);
}
