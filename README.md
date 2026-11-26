# Musafir Pahadi Café

A fictional Himalayan café and DevOps portfolio project. Built with React 19, TypeScript, TanStack Start, and Tailwind CSS v4. The site includes eight public pages, individual blog articles, category-filtered menus, a gallery viewer, and validated enquiry and traveller-story forms.

## Run locally

Prerequisites: Node.js 22+ and Bun (or npm).

```sh
bun install --frozen-lockfile
bun run dev
```

With npm, use `npm install` and `npm run dev`. Open the address printed by Vite.

```sh
bun run test
```

## Structure

```text
src/routes/                     Public pages and per-page social metadata
src/components/cafe/            Shared navigation, page shell, and forms
src/components/ui/              Reusable design-system controls
src/config/cafe.ts              Illustrative location, hours, and contact configuration
src/features/cafe/content.ts    Menu, journal examples, articles, and photo paths
src/features/cafe/validation.ts Shared client/server Zod validation
src/features/cafe/submissions.functions.ts  Server-only persistence action
src/integrations/supabase/      Generated backend connection adapters
src/styles.css                 Semantic colour tokens and responsive design
src/test/                      Routing and validation tests
public/images/                 Original generated café photography
 drizzle/migrations/            Database schema and access rules
```

Editorial content is intentionally static and portable. The sample traveller entries are fictional. Submitted stories stay pending until an administrator approves them. Approved story names, titles and text appear in the journal; emails stay private. Email delivery is not included.

## Administrator access

Open `/auth` (or **Admin sign in** in the footer) and use Google or Lovable sign-in. The verified account `sakharepravin.dev@gmail.com` automatically receives the initial administrator role. `/admin` provides a private inbox, search, type/status filters, story approval/rejection, and enquiry read status. Signing in with another email does not grant administrator access. Do not share your account credentials.

Database roles authorize each server action as well as database row access. Only administrators can read submissions or change review status. Visitors can only submit pending messages. A public view exposes approved story content without emails. Apply both SQL migrations for an external compatible backend. Change the verified-email bootstrap in your own deployment before handing ownership to a different administrator. Managed Google/Lovable OAuth requires Lovable's hosting broker; for independent hosting, replace the two isolated social sign-in calls with your own backend's configured OAuth flow and redirects. Do not expect the managed broker to work on an unrelated standalone host.

## Submission persistence

The preview uses Lovable Cloud. The application writes using a public insert-only PostgREST connection, never a privileged server key. Visitors cannot list, edit, or delete stored messages. The schema imposes length and type constraints; a trigger limits repeated submissions from the same email to one per minute. The form additionally includes a honeypot, field validation, pending state, and readable success/error feedback. Shared Zod validation runs again on the server. For a production public launch, add stronger abuse protection and a retention policy appropriate to your deployment.

Connection values stay in environment configuration, not source. To run against your own compatible backend outside Lovable, provide:

| Variable                        | Scope          | Purpose                               |
| ------------------------------- | -------------- | ------------------------------------- |
| `SUPABASE_URL`                  | Server runtime | PostgREST-compatible backend base URL |
| `SUPABASE_PUBLISHABLE_KEY`      | Server runtime | Public insert-only API key            |
| `VITE_SUPABASE_URL`             | Build          | Browser adapter backend URL           |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build          | Public browser API key                |

Apply the SQL from `drizzle/migrations/0000_create_cafe_submissions.sql` to your own PostgreSQL/PostgREST backend, including grants, policies, index and trigger. That SQL uses the standard `anon`, `authenticated`, and `service_role` API roles. A plain PostgreSQL server without PostgREST is not a drop-in replacement; adapt the isolated submission action to your chosen data-access layer. No service-role key is required for café submissions. Do not commit local environment files or private credentials.

Without backend configuration, pages, menus, articles and gallery still work; submissions display an unavailable message rather than pretending to save. Contact details and opening hours are illustrative, use a reserved `.example` email, and do not represent a real bookable venue.

## Portable server deployment

Run the standalone build **outside the Lovable sandbox**:

```sh
bun run build:selfhost
bun run start
```

`build:selfhost` selects Nitro’s `node-server` preset using `NITRO_PRESET`. The hosting sandbox intentionally pins its own output target; it is not a place to validate the standalone Node artifact. The Node deployment should produce `.output/server/index.mjs` plus `.output/public`; preserve the entire `.output` directory. Configure runtime host/port through Nitro’s `HOST`/`PORT` environment variables as appropriate. Do not ship a development Vite server.

The generated photographs are included in `public/images` and served directly, so neither previews nor container deployments depend on Lovable’s asset proxy. Fonts are requested from Google Fonts with Georgia/sans-serif fallbacks; they can be self-hosted if offline rendering is required. Page routing and server functions use standard TanStack APIs and same-origin HTTP requests, not hosting-only functions.

For future Docker/Kubernetes work:

1. Build with the Node preset in a separate builder stage.
2. Copy `.output` into a minimal Node 22+ runtime image; run `node .output/server/index.mjs`.
3. Supply public browser configuration at build time and server configuration at runtime using your own secret management.
4. Serve the app behind HTTPS; configure ingress and a readiness check against `/`.
5. Keep the database outside the ephemeral application container and apply schema migrations as a controlled deployment task.

Docker and Kubernetes manifests are not included, and a standalone container build has not been executed here. The current verified target is the running preview.

## Content and images

Edit `src/config/cafe.ts` for venue details and `src/features/cafe/content.ts` for menu items, stories, and articles. Photography is AI-generated for the fictional café, not a claim about a real location. Every page has its own title, description, and social metadata. The layout supports desktop, tablet, and mobile, and animations respect reduced-motion preferences.
