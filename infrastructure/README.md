# Infrastructure

| Path                        | Purpose                                                                       |
| --------------------------- | ----------------------------------------------------------------------------- |
| `docker/Dockerfile.web`     | Multi-stage Next.js standalone image, non-root uid 1001, healthcheck          |
| `docker/Dockerfile.api`     | Multi-stage Express + Prisma image, non-root, healthcheck on `/api/v1/health` |
| `docker/docker-compose.yml` | PostgreSQL 16 + API + web, optional nginx edge proxy (`--profile proxy`)      |
| `docker/nginx.conf`         | Reverse proxy, gzip, security headers, immutable static caching               |
| `docker/.dockerignore`      | Keeps images small and secrets out                                            |
| `k8s/signal.yaml`           | Optional Deployments, Services, ConfigMap and Ingress                         |
| `k8s/secrets.example.yaml`  | Secret template with creation instructions                                    |

## Quick commands

```bash
npm run docker:up                                   # db + api + web
npm run docker:down
docker compose -f infrastructure/docker/docker-compose.yml --profile proxy up -d
docker compose -f infrastructure/docker/docker-compose.yml logs -f api
```

Build context is the **repository root** (the Dockerfiles copy both workspaces), which is
why compose sets `context: ../..`.

`BUILD_STANDALONE=true` is set only in the web Dockerfile so `next start` keeps working
for local production runs while containers get the standalone server.

See [../docs/deployment.md](../docs/deployment.md) for the full guide, production
checklist and runbook.
