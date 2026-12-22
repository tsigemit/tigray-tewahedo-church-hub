<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public site data (editable text, announcements, events, schedule) is loaded once by the root route loader and read with `useSite()` / `useContent()` from `src/lib/use-site.ts`; after an admin change call `router.invalidate()`. Why: header, footer and every page share it and it must be server-rendered.
- Editable text blocks are listed in `src/lib/content.ts`; their defaults are the `c_<key>` entries in `src/lib/i18n/dictionaries.ts`, and the database stores only overrides. Why: new blocks need no migration and unverified church facts stay marked as placeholders.
- Wording that administrators may change is listed in `src/lib/form-texts.ts` and stored in `site_content` under `t_<dictionary key>`; `t()` applies those overrides per language. Why: wording fixes need no code change, and an empty language keeps its built-in text.
- All visitor-facing text goes through `useI18n().t()` with entries in all three dictionaries (en, ti, sv). The admin area is English only.
- Event times are stored as wall-clock values in UTC and always formatted with `timeZone: "UTC"`. Why: avoids server/browser time-zone drift.
- Visitor forms insert through server functions in `src/lib/forms.functions.ts` with the service-role client; the submission tables have no visitor access. Admin server functions each call `assertAdmin`.
- Sign-up is off; administrators are rows in `user_roles`. New ones arrive only through an `admin_invitations` row claimed once by the sign-in hook, and only an admin whose row has `can_manage_admins` may invite or remove (server functions in `src/lib/admins.functions.ts`). Why: no account may promote itself, and a removed admin must stay removed. Event pictures live in the private `event-images` bucket and are stored as long-lived signed links.
