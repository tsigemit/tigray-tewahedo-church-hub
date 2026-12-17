import { IdentityServiceClient } from "@lovableapis/identity";

import { lovable } from "@/integrations/lovable.server";

let identity: IdentityServiceClient | null = null;

// Only used to email invitations, so the token is limited to managing users.
export function getIdentity(): IdentityServiceClient {
  identity ??= new IdentityServiceClient({
    accessTokenProvider: lovable.auth.service.accessTokenProvider({
      resource: "https://identity.lovableapis.com",
      scope: "https://www.lovableapis.com/scope/identity.users",
    }),
  });
  return identity;
}
