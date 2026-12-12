# Musafir Café

A fictional Himalayan café and DevOps portfolio project. Built with React 19, TypeScript, TanStack Start, and Tailwind CSS v4. The site includes eight public pages, individual blog articles, category-filtered menus, a gallery viewer, and validated enquiry and traveller-story forms.

## Run locally

Prerequisites: Node.js 22+ and Bun (or npm).

```sh
bun install --frozen-lockfile
bun run dev
```

With npm, use `npm install` and `npm run dev`. Open the address printed by Vite.

Pages, menus, articles and the gallery work without a backend. To enable forms and the admin inbox, set up Supabase first (see below) and copy `.env.example` to `.env`.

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

## Backend setup (Supabase)

1. Create a Supabase project.
2. In the SQL Editor, run `drizzle/migrations/0000_create_cafe_submissions.sql`, then `0001_add_cafe_admin_moderation.sql`, in that order.
3. Copy `.env.example` to `.env` and fill in the project URL, publishable (anon) key and project ID from **Project Settings → API**.
4. For admin sign-in, enable the **Google** provider under **Authentication → Sign In / Providers**, using an OAuth client from Google Cloud Console whose authorised redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Under **Authentication → URL Configuration**, add each address the app runs on to **Redirect URLs**, for example `http://localhost:8080/auth` (use whatever port Vite prints) and later your production domain.

## Administrator access

Open `/auth` (or **Admin sign in** in the footer) and sign in with Google. The verified account `sakharepravin.dev@gmail.com` automatically receives the initial administrator role. `/admin` provides a private inbox, search, type/status filters, story approval/rejection, and enquiry read status. Signing in with another email does not grant administrator access. Do not share your account credentials.

Database roles authorize each server action as well as database row access. Only administrators can read submissions or change review status. Visitors can only submit pending messages. A public view exposes approved story content without emails. Apply both SQL migrations for an external compatible backend. Change the verified-email bootstrap in your own deployment before handing ownership to a different administrator. Sign-in uses Supabase's own Google OAuth provider, so it works on any host whose URL is listed in the Supabase redirect settings.

## Submission persistence

The backend is a Supabase project. The application writes using a public insert-only PostgREST connection, never a privileged server key. Visitors cannot list, edit, or delete stored messages. The schema imposes length and type constraints; a trigger limits repeated submissions from the same email to one per minute. The form additionally includes a honeypot, field validation, pending state, and readable success/error feedback. Shared Zod validation runs again on the server. For a production public launch, add stronger abuse protection and a retention policy appropriate to your deployment.

Connection values stay in environment configuration, not source. Provide these (see `.env.example`):

| Variable                        | Scope          | Purpose                               |
| ------------------------------- | -------------- | ------------------------------------- |
| `SUPABASE_URL`                  | Server runtime | PostgREST-compatible backend base URL |
| `SUPABASE_PUBLISHABLE_KEY`      | Server runtime | Public insert-only API key            |
| `VITE_SUPABASE_URL`             | Build          | Browser adapter backend URL           |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build          | Public browser API key                |

Apply the SQL from `drizzle/migrations/0000_create_cafe_submissions.sql` to your own PostgreSQL/PostgREST backend, including grants, policies, index and trigger. That SQL uses the standard `anon`, `authenticated`, and `service_role` API roles. A plain PostgreSQL server without PostgREST is not a drop-in replacement; adapt the isolated submission action to your chosen data-access layer. No service-role key is required for café submissions. Do not commit local environment files or private credentials.

Without backend configuration, pages, menus, articles and gallery still work; submissions display an unavailable message rather than pretending to save. Contact details and opening hours are illustrative, use a reserved `.example` email, and do not represent a real bookable venue.

## Portable server deployment

Build and run the standalone Node server:

```sh
bun run build:selfhost
bun run start
```

`build:selfhost` selects Nitro’s `node-server` preset using `NITRO_PRESET`. The Node deployment should produce `.output/server/index.mjs` plus `.output/public`; preserve the entire `.output` directory. Configure runtime host/port through Nitro’s `HOST`/`PORT` environment variables as appropriate. Do not ship a development Vite server.

The generated photographs are included in `public/images` and served directly, so deployments do not depend on any hosting-specific asset proxy. Fonts are requested from Google Fonts with Georgia/sans-serif fallbacks; they can be self-hosted if offline rendering is required. Page routing and server functions use standard TanStack APIs and same-origin HTTP requests, not hosting-only functions.

## Docker

The `Dockerfile` uses a two-stage build: the first stage installs dependencies and runs `build:selfhost`; the second copies only `.output` into a small `node:22-alpine` image that runs as the non-root `node` user on port 3000.

```sh
cp .env.example .env   # fill in your Supabase values
docker compose up --build -d
curl http://localhost:3000/api/health
```

- `VITE_SUPABASE_*` values are **build arguments** (baked into the browser bundle); `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are **runtime environment variables**. Both are publishable keys, not secrets.
- `GET /api/health` returns `{"status":"ok","version":...}` and backs the container `HEALTHCHECK`. It does not call Supabase, so a backend outage does not restart healthy containers. Set `APP_VERSION` at build time to report the deployed version.
- For admin sign-in from the container, add `http://localhost:3000/auth` to the Supabase redirect URLs.
- Keep the database outside the container and apply schema migrations as a separate, controlled step.

## Kubernetes (Helm)

The Helm chart in `deploy/helm/musafir-cafe` runs the same image on Kubernetes: a Deployment (rolling updates, `/api/health` readiness and liveness probes, non-root, CPU/memory limits, a `preStop` delay for zero-downtime rollouts) and a ClusterIP Service.

Runtime config comes from a Secret created **outside** the chart from your `.env`, so real values never go into git or Helm values. Run this once per cluster:

```sh
kubectl create secret generic musafir-env --from-env-file=.env
```

To deploy on a local [kind](https://kind.sigs.k8s.io/) cluster (named `dev` here), first build the image as in [Docker](#docker), tagging it with `<git-sha>-local` and passing the `VITE_SUPABASE_*` build arguments. Then:

```sh
TAG=$(git rev-parse --short HEAD)-local
kind load docker-image musafir-cafe:$TAG --name dev     # kind cannot see host images
helm upgrade --install cafe deploy/helm/musafir-cafe --set image.tag=$TAG --wait
kubectl port-forward svc/cafe-musafir-cafe 8090:80      # http://localhost:8090
```

Common operations:

```sh
helm upgrade cafe deploy/helm/musafir-cafe --reuse-values --set replicaCount=3   # scale
helm upgrade cafe deploy/helm/musafir-cafe --reuse-values --set image.tag=<tag>  # new version
helm history cafe && helm rollback cafe <revision>                                # roll back
```

- `image.tag` is required (always `<git-sha>-<build>`, never `latest`); `pullPolicy: IfNotPresent` uses the image already loaded on the node.
- For admin sign-in through the port-forward, add `http://localhost:8090/auth` to the Supabase redirect URLs.

## CI/CD on AWS (Jenkins, Terraform, EKS, monitoring)

The full pipeline from a commit to a monitored deployment on AWS. The infrastructure is short-lived: it is created for a demo and destroyed afterwards, so everything is reproducible from code.

```text
GitHub (main) ─▶ Jenkins (ci/jenkins, Docker)
                   1. lint & test   2. docker build   3. smoke test /api/health
                   4. push image ─────────────▶ Amazon ECR
                   5. helm upgrade ───────────▶ Amazon EKS ─▶ ALB ─▶ 2 app pods ─▶ Supabase
                      (auto-rollback, then checks the live URL)        ▲
                                                                       │ probes / scrapes
                                         Prometheus ─▶ Alertmanager, Grafana dashboard
```

| Layer | Tool | Where |
|---|---|---|
| CI and CD | Jenkins pipeline; deploy stages run only when `DEPLOY_TO_EKS` is ticked | `Jenkinsfile`, `ci/jenkins/` |
| State, CI identity, budget alarm | Terraform, kept permanently (about free) | `infra/terraform/bootstrap/` |
| VPC, EKS, nodes, ECR | Terraform, only while demoing | `infra/terraform/eks/` |
| Load balancer controller, monitoring | Terraform (Helm releases) | `infra/terraform/platform/` |
| The app | Helm chart with an ALB Ingress | `deploy/helm/musafir-cafe/` (`values-aws.yaml`) |

Design choices:

- **Three separate Terraform states**, so a mistake in one layer cannot destroy another. S3-native state locking needs no DynamoDB table.
- **Least-privilege CI.** The `musafir-jenkins` IAM user can push to one ECR repository and deploy only into the `musafir` namespace.
- **No secrets in git.** `.env` is a Jenkins secret file and becomes a Kubernetes Secret at deploy time.
- **Cost control.** A budget alarm, no persistent volumes, and Grafana and Prometheus reached through `kubectl port-forward` instead of extra load balancers. A one-hour demo costs under $1, compared with about $200 a month if left running.
- **Monitoring.** kube-prometheus-stack, a blackbox exporter probing `/api/health`, app-specific alert rules, and a provisioned **Musafir Café** Grafana dashboard.

The step-by-step runbook (create, deploy, monitor, tear down, troubleshoot) is in [`infra/terraform/README.md`](infra/terraform/README.md).

### Demo run (12 December 2026)

Created from code, deployed by Jenkins, monitored, then fully destroyed. The AWS account ID is blurred in these screenshots.

**The site live on AWS** behind the Application Load Balancer:

![Musafir Café served from EKS through the ALB](docs/images/01-site-live-on-alb.jpg)

**Jenkins:** build #3 ran all stages including *Push to ECR* and *Deploy to EKS* (build #2 was CI only):

![Jenkins stage view](docs/images/02-jenkins-stage-view.png)

**Kubernetes:** two app pods and the ALB Ingress:

![kubectl get pods,ingress](docs/images/03-kubectl-pods-ingress.png)

<details>
<summary><b>AWS console:</b> ECR image, EKS cluster, worker nodes</summary>

![ECR repository with the pushed image](docs/images/04-ecr-image.png)
![EKS cluster musafir-eks, Kubernetes 1.37, Active](docs/images/05-eks-cluster.png)
![Two t3.medium worker nodes in two Availability Zones](docs/images/06-ec2-nodes.png)

</details>

<details>
<summary><b>Monitoring:</b> Prometheus targets, alert rules, Grafana</summary>

![Prometheus targets, including the blackbox probe of /api/health](docs/images/07-prometheus-targets.png)
![Prometheus alert rules, all inactive](docs/images/08-prometheus-alerts.png)
![Grafana metrics from Prometheus](docs/images/09-grafana-metrics.png)

</details>

## Content and images

Edit `src/config/cafe.ts` for venue details and `src/features/cafe/content.ts` for menu items, stories, and articles. Photography is AI-generated for the fictional café, not a claim about a real location. Every page has its own title, description, and social metadata. The layout supports desktop, tablet, and mobile, and animations respect reduced-motion preferences.
