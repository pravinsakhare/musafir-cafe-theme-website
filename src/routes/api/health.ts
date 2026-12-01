import { createFileRoute } from "@tanstack/react-router";

// Liveness check for Docker, load balancers and ECS.
// It only proves the Node server is up and answering requests; it deliberately does not
// call Supabase, so a backend outage does not make the orchestrator restart healthy containers.
export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () =>
        Response.json(
          {
            status: "ok",
            version: process.env.APP_VERSION ?? "dev",
            uptimeSeconds: Math.round(process.uptime()),
          },
          { headers: { "cache-control": "no-store" } },
        ),
    },
  },
});
