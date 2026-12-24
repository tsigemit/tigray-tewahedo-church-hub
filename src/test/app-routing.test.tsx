import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

// Old bookmarks must not expose the removed registration form.
describe("Removed volunteer registration", () => {
  it("permanently redirects old links to the home page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const route = router.routesById["/volunteer"];
    expect(route.options.component).toBeUndefined();
    expect(() => route.options.beforeLoad?.({} as never)).toThrow();
    try {
      route.options.beforeLoad?.({} as never);
    } catch (redirect) {
      expect(redirect).toMatchObject({ options: { to: "/", statusCode: 301 } });
    }
  });
});
