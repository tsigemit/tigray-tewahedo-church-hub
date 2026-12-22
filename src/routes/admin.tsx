import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, ShieldCheck, UserCog } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AdminsAdmin } from "@/components/admin/Admins";
import { FormTextAdmin } from "@/components/admin/FormTexts";
import { AnnouncementsAdmin, EventsAdmin, SchedulesAdmin, WebsiteTextAdmin } from "@/components/admin/ContentEditors";
import { ServiceRequestsAdmin } from "@/components/admin/ServiceRequests";
import { ADMIN_DATA_KEY } from "@/components/admin/shared";
import { MembershipAdmin, MessagesAdmin, VolunteerAdmin } from "@/components/admin/Submissions";
import { CrossMark } from "@/components/CrossMark";
import { Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { getAdminData, getAdminStatus } from "@/lib/admin.functions";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "announcements", label: "Announcements" },
  { id: "events", label: "Events" },
  { id: "schedule", label: "Service schedule" },
  { id: "membership", label: "Membership applications" },
  { id: "volunteers", label: "Volunteer applications" },
  { id: "requests", label: "Service requests" },
  { id: "messages", label: "Messages" },
  { id: "text", label: "Website text" },
  { id: "formtext", label: "Service form text" },
  { id: "admins", label: "Administrators" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    tab: z.string().optional(),
    error: z.string().optional(),
    error_description: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Administration – Tigray Orthodox Tewahdo Church" },
      { name: "description", content: "Administration area for church administrators." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <Section className="max-w-xl">
      <div className="rounded-lg border border-border bg-card p-8 text-center shadow-soft">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary text-gold">
          <CrossMark className="size-11" />
        </span>
        {children}
      </div>
    </Section>
  );
}

function AdminPage() {
  const { data: session, isPending } = lovable.auth.useSession();
  if (!session) return isPending ? <Panel><p className="mt-6 text-muted-foreground">Loading…</p></Panel> : <SignInPanel />;
  return <SignedIn name={session.user.name ?? session.user.email ?? "Administrator"} email={session.user.email} image={session.user.image} />;
}

function SignInPanel() {
  const { lang } = useI18n();
  const router = useRouter();
  const search = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const failed = search.error !== undefined;
  return (
    <Panel>
      <h1 className="mt-6 text-3xl text-primary">Administration</h1>
      <p className="mt-2 text-muted-foreground">This area is for authorized church administrators only.</p>
      {(failed || error) && (
        <p role="alert" className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          Sign-in did not complete. {search.error === "access_denied" ? "This account is not allowed to sign in." : (error ?? search.error_description ?? "")}
        </p>
      )}
      <Button
        size="lg"
        className="mt-6"
        onClick={() => {
          setError(null);
          void lovable.auth
            .signIn({ callbackURL: "/admin", errorCallbackURL: "/admin", locale: [lang, "en"] })
            .then((result) => {
              if (result?.error) setError(result.error.message ?? "Please try again.");
              else void router.invalidate();
            });
        }}
      >
        <ShieldCheck className="size-5" />
        <span>{failed ? "Try signing in again" : "Administrator sign-in"}</span>
      </Button>
    </Panel>
  );
}

function AccountBar({ name, email, image }: { name: string; email: string | undefined; image: string | null | undefined }) {
  const { lang } = useI18n();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-soft">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-center gap-3">
          {image ? (
            <img src={image} alt="" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            {email && email !== name && <p className="truncate text-sm text-muted-foreground">{email}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const result = lovable.auth.openAccount({ locale: [lang, "en"] });
              setError(result.error ? (result.error.message ?? "The account page could not be opened.") : null);
            }}
          >
            <UserCog className="size-4" />
            <span>Manage account</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void lovable.auth.signOut({ callbackURL: "/" }).then((result) => {
                if (result?.error) setError(result.error.message ?? "Sign-out failed.");
                else void router.invalidate();
              });
            }}
          >
            <LogOut className="size-4" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function SignedIn(props: { name: string; email: string | undefined; image: string | null | undefined }) {
  const status = useQuery({ queryKey: ["admin-status"], queryFn: useServerFn(getAdminStatus), retry: false });
  return (
    <Section>
      <h1 className="text-4xl text-primary">Administration</h1>
      <div className="mt-3 mb-6 h-px w-24 bg-gold" aria-hidden="true" />
      <AccountBar {...props} />
      <div className="mt-6">
        {status.isPending ? (
          <p className="text-muted-foreground">Checking your access…</p>
        ) : status.isError ? (
          <p role="alert" className="font-medium text-destructive">
            Your access could not be checked. Please reload the page or sign in again.
          </p>
        ) : status.data.isAdmin ? (
          <Dashboard canManageAdmins={status.data.canManageAdmins} />
        ) : (
          <div role="alert" className="rounded-lg border border-gold bg-card p-6">
            <h2 className="text-2xl text-primary">This account is not an administrator</h2>
            <p className="mt-2 text-muted-foreground">
              You are signed in, but this account has not been given administrator access to the church website.
            </p>
          </div>
        )}
      </div>
    </Section>
  );
}

function Dashboard({ canManageAdmins }: { canManageAdmins: boolean }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tabs = TABS.filter((t) => t.id !== "admins" || canManageAdmins);
  const tab: TabId = tabs.find((t) => t.id === search.tab)?.id ?? "announcements";
  const { data, isPending, isError } = useQuery({ queryKey: ADMIN_DATA_KEY, queryFn: useServerFn(getAdminData), retry: false });

  if (isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (isError)
    return (
      <p role="alert" className="font-medium text-destructive">
        The administration data could not be loaded. Please reload the page.
      </p>
    );

  const waiting: Partial<Record<TabId, number>> = {
    membership: data.membership.filter((r) => r.status === "pending").length,
    volunteers: data.volunteer.filter((r) => r.status === "pending").length,
    requests: data.requests.filter((r) => r.status === "new").length,
    messages: data.contact.filter((r) => r.status === "pending").length,
  };

  return (
    <div>
      <div role="tablist" aria-label="Administration sections" className="flex flex-wrap gap-2 border-b border-border pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => void navigate({ to: ".", search: { tab: t.id } })}
            className={cn(
              "min-h-11 rounded-md border px-3 py-2 text-[0.95rem] font-medium transition-colors",
              tab === t.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-gold",
            )}
          >
            {t.label}
            {(waiting[t.id] ?? 0) > 0 && (
              <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-accent-foreground">{waiting[t.id]}</span>
            )}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="pt-6">
        {tab === "announcements" && <AnnouncementsAdmin rows={data.announcements} />}
        {tab === "events" && <EventsAdmin rows={data.events} />}
        {tab === "schedule" && <SchedulesAdmin rows={data.schedules} />}
        {tab === "membership" && <MembershipAdmin rows={data.membership} />}
        {tab === "volunteers" && <VolunteerAdmin rows={data.volunteer} />}
        {tab === "requests" && <ServiceRequestsAdmin rows={data.requests} />}
        {tab === "messages" && <MessagesAdmin rows={data.contact} />}
        {tab === "text" && <WebsiteTextAdmin rows={data.content} />}
        {tab === "formtext" && <FormTextAdmin rows={data.content} />}
        {tab === "admins" && <AdminsAdmin />}
      </div>
    </div>
  );
}
