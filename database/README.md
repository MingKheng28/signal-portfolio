# Database

PostgreSQL 16 with Prisma 6. The authoritative schema lives in
[`../backend/prisma/schema.prisma`](../backend/prisma/schema.prisma).

| Path                       | Purpose                                                                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `seed/content.json`        | Canonical content model — read by the web app, the API fallback and the Prisma seed                                                     |
| `migrations/0001_init.sql` | Exact SQL generated from the Prisma schema (`prisma migrate diff --from-empty`). Used by the Docker PostgreSQL entrypoint on first boot |
| `ERD.md`                   | Entity relationship documentation                                                                                                       |

## Commands

```bash
npm run db:generate    # prisma generate
npm run db:push        # push schema to the database (development)
npm run db:migrate     # create and apply a named migration
npm run db:seed        # load content + believable engagement records
npm run db:studio      # Prisma Studio GUI
```

## Editing content

Two ways, both valid:

1. **Dashboard** (`/dashboard` → Content) — writes to PostgreSQL. Preferred once the
   database is running; changes are audited.
2. **`seed/content.json`** — changes the bundled fallback that the site renders when no
   database is reachable. Re-run `npm run db:seed` to push it into PostgreSQL, and
   `npm run cv:pdf && npm run cv:json` to refresh the static resume exports.

The database read merges over the seed shape, so adding a field to the JSON never breaks
an existing database row.

## Regenerating the SQL bootstrap

```bash
npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel backend/prisma/schema.prisma \
  --script > database/migrations/0001_init.sql
```
