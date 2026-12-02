# CI toolbox image used by the Jenkinsfile for install, lint and test.
# Real Node (Vitest needs it) plus Bun (package manager / script runner),
# the same pairing as the app's build stage.
FROM node:22-slim
COPY --from=oven/bun:1.4.5 /usr/local/bin/bun /usr/local/bin/bun
