## Project setup

- **Database.** The backend is a self-managed Supabase project. Schema changes go in a
  new numbered file in `drizzle/migrations/`; never edit a migration that has already
  been applied. Apply new migrations to Supabase deliberately (SQL Editor or CLI).
- **Generated files.** Do not hand-edit a file whose header says it is automatically
  generated; regenerate it instead.
- **Auth.** Admin sign-in uses Supabase's native Google OAuth provider. Every URL the
  app runs on must be listed under Supabase Auth → URL Configuration → Redirect URLs.
- **Secrets.** Keep real values in an untracked `.env` (template: `.env.example`) or the
  deployment's secret store. Never commit them, and never use a service-role key in
  the app.
- **Git.** `main` is the stable branch; do work on feature branches and avoid rewriting
  history that has already been pushed.

## Application architecture

- Keep the public café pages in TanStack file routes and reusable presentation in `src/components/cafe`; this keeps navigation type-safe and avoids duplicated page shells.
- Keep illustrative café configuration and editorial data separate from UI; content changes should not alter submission logic.
- Share Zod submission validation between forms and server functions; all public writes must be validated on both boundaries.
- Use insert-only anonymous database access for enquiries and pending stories; visitors must never be able to read private emails or other submissions.
- Ship café photos in `public/images` for standalone deployments; the site's visual experience must not require a hosting-specific asset proxy.

- Select the standalone Node build through `NITRO_PRESET=node-server` (`bun run build:selfhost`); this is the build used for containers and AWS.
- Keep admin pages under the client-only authenticated layout and authorize every inbox function through database roles; route protection alone does not secure private data.
- Expose approved stories through a narrow public view with no emails; public journal reads must never query private submissions.
- Assign the initial admin role only through an Auth lifecycle trigger checking a verified email; account metadata and client storage never grant privileges.
