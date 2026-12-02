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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Transactions live in the Lovable Cloud table `public.transactions` (row-level security by `user_id`, which the database fills from the signed-in user); all reads and writes go through `src/lib/transactions-queries.ts` (TanStack Query + browser client). Why: one data layer; screens never query the backend directly.
- Signed-in pages live under `src/routes/_authenticated/` (client-only gate in `route.tsx`, which also renders the app shell); `/auth` (sign-in) and `/signup` are the only public pages. Why: the session is in the browser, so the gate cannot run on the server.
- List filters on the transactions page live in the URL search (`type`, `category`, `q`) and are applied by `filterTransactions` in `src/lib/finance.ts`. Why: shareable, reload-safe filters with tested logic.
- All money math and date/money formatting goes through pure helpers in `src/lib/finance.ts` (tested in `src/test/finance.test.ts`); format by hand, not with Intl. Why: server and browser must render identical text.
- The app is dark by default (`class="dark"` on `<html>`), UI copy is Ukrainian, amounts are in UAH. Why: user's brief.
- Navigation items live in `src/components/app-sidebar.tsx` (shadcn sidebar, `collapsible="icon"`); the trigger sits in the header in `app-shell.tsx`. Why: one nav for desktop and the mobile sheet.
- Income, expense and accent colors are the `--income`, `--expense` and `--primary` tokens in `src/styles.css`; headings use `font-display` at weight 600. Why: user's palette and type choices change in one place.
