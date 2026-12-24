import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve old links without offering registration.
export const Route = createFileRoute("/volunteer")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
