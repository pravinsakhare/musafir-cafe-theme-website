# syntax=docker/dockerfile:1

# ---------- Stage 1: build ----------
# Full Node image with Bun added, used only to install dependencies and compile the app.
FROM node:22-slim AS build
COPY --from=oven/bun:1.4.5 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

# Install dependencies first so Docker can cache this layer when only source code changes.
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# Browser config is baked into the JavaScript bundle at build time.
# These are publishable (public) values, never secrets.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_SUPABASE_PROJECT_ID

COPY . .
RUN bun run build:selfhost

# ---------- Stage 2: runtime ----------
# Small image that contains only Node and the compiled .output folder (no source, no node_modules).
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

# Version label shown by /api/health; the CI pipeline passes the git commit here.
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION

COPY --from=build --chown=node:node /app/.output ./.output

# Run as the unprivileged "node" user that the official image provides, not root.
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
