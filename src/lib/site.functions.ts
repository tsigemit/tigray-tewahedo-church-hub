import { createServerFn } from "@tanstack/react-start";

import { DEFAULT_LANG } from "./i18n";
import { fetchSiteData } from "./site.server";

export const getSiteData = createServerFn({ method: "GET" }).handler(async () => fetchSiteData());

// Signed-in visitor (if any) and the language saved in the visitor's cookie.
export const getBoot = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequest, setResponseHeader } = await import("@tanstack/react-start/server");
  const { lovable } = await import("@/integrations/lovable.server");
  setResponseHeader("Cache-Control", "private, no-store");
  const request = getRequest();
  const cookie = request?.headers.get("cookie") ?? "";
  const lang = /(?:^|;\s*)site_lang=(en|ti|sv)(?:;|$)/.exec(cookie)?.[1] ?? DEFAULT_LANG;
  const session = request
    ? await lovable.auth.getClientSession({ request }).catch((error: unknown) => {
        console.error("Failed to load the session", error);
        return null;
      })
    : null;
  return { session, lang };
});
