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

## Application architecture

- Keep the public café pages in TanStack file routes and reusable presentation in `src/components/cafe`; this keeps navigation type-safe and avoids duplicated page shells.
- Keep illustrative café configuration and editorial data separate from UI; content changes should not alter submission logic.
- Share Zod submission validation between forms and server functions; all public writes must be validated on both boundaries.
- Use insert-only anonymous database access for enquiries and pending stories; visitors must never be able to read private emails or other submissions.
- Ship café photos in `public/images` for standalone deployments; the site's visual experience must not require a hosting-specific asset proxy.

- Select the standalone Node build through `NITRO_PRESET=node-server` outside the sandbox; keep hosted build defaults unchanged so both deployment targets remain supported.
- Keep admin pages under the client-only authenticated layout and authorize every inbox function through database roles; route protection alone does not secure private data.
- Expose approved stories through a narrow public view with no emails; public journal reads must never query private submissions.
- Assign the initial admin role only through an Auth lifecycle trigger checking a verified email; account metadata and client storage never grant privileges.
