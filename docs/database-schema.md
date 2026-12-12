# Database schema

PostgreSQL 16 · Prisma 6 · source of truth: `backend/prisma/schema.prisma`.
Visual ERD: [../database/ERD.md](../database/ERD.md). SQL bootstrap: `database/migrations/0001_init.sql`.

27 models, 12 enums. Every list is ordered explicitly; every foreign key cascades or
nulls deliberately; JSON columns hold flexible lists that do not need their own table.

## Identity & access

| Model          | Purpose              | Key fields                                                                                     |
| -------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `User`         | Owner/admin accounts | `email` unique, `passwordHash`, `role`, `provider`, `externalId` unique (Clerk), `lastLoginAt` |
| `RefreshToken` | Rotating sessions    | `tokenHash` unique, `userId`, `expiresAt`, `revokedAt`, `userAgent`, `ip`                      |
| `AuditLog`     | Every mutation       | `action`, `entity`, `entityId`, `summary`, `metadata`, `ip`                                    |

`RefreshToken.tokenHash` stores a SHA-256 hash, never the token. Reuse of a revoked
token revokes the whole family for that user.

## Profile

| Model        | Purpose                                                                                                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Profile`    | Singleton (`id = "singleton"`). Name, headline, tagline, summary, longBio, role, years, location, timezone, email, phone, avatar, resume/cv URLs, availability, languages, interests, values, funFacts, nowItems, githubHandle, SEO fields |
| `SocialLink` | Ordered, visibility-flagged profile links                                                                                                                                                                                                  |

Bilingual fields are stored in the seed JSON (`summary` / `summaryVi`); the database
`Profile` keeps the canonical English plus JSON lists.

## Career history

| Model           | Purpose            | Notes                                                                                                                         |
| --------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `Experience`    | Roles              | `employment` enum, `current`, `startDate`/`endDate`, `highlights` JSON, `metrics` JSON, `stack` JSON, `published`, `order`    |
| `Education`     | Degrees & training | `institution`, `degree`, `field`, `grade`, `highlights`                                                                       |
| `Skill`         | Capability         | `name`/`slug` unique, `category` + `level` enums, `proficiency` 0–100, `years`, `color`, `blurb`, `evidence` JSON, `featured` |
| `Certification` | Credentials        | `issuer`, `credentialId`, `credentialUrl`, `issuedAt`, `expiresAt`, `skills`                                                  |

## Work & writing

| Model         | Purpose          | Notes                                                                                                                                                              |
| ------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Project`     | Case studies     | `slug` unique, `status` enum, `featured`, problem/solution/impact, `stack`/`tags`/`metrics`/`highlights`/`architecture` JSON, repo/live URLs, stars/forks/language |
| `Post`        | Blog             | `slug` unique, `content` markdown, `status` enum, `readingMinutes`, `views`, `likes`, `authorId`, `publishedAt`, SEO fields                                        |
| `Series`      | Post collections | `slug` unique, ordered                                                                                                                                             |
| `Testimonial` | Quotes           | `author`, `role`, `company`, `quote`, `relation`, `featured`                                                                                                       |

## Growth

| Model                    | Purpose              | Notes                                                                                                |
| ------------------------ | -------------------- | ---------------------------------------------------------------------------------------------------- |
| `RoadmapItem`            | Personal development | `quarter`, `status` enum, `progress`, `category`, `skills`/`resources`/`outcomes` JSON, target dates |
| `CareerGoal`             | Direction            | `horizon` enum (SHORT/MID/LONG), `status`, `progress`, `why`, `milestones` JSON, `metrics` JSON      |
| `OpenSourceContribution` | Public work          | `kind` enum, `repo`, `repoUrl`, `state`, `number`, additions/deletions, `mergedAt`                   |

## GitHub intelligence

| Model            | Purpose                                                                                                                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GithubSnapshot` | Time series: followers, repos, stars, forks, languages, topics, specializations, activity grid, streak, score, raw payload, `capturedAt`                                                           |
| `GithubRepo`     | Per-repository mirror: `githubId` BigInt unique, language, topics, counts, size, flags (`isFork`, `isArchived`, `hasReadme`, `hasCi`, `hasTests`), license, `qualityScore`, `pushedAt`, `syncedAt` |

Snapshots are append-only, so the dashboard can chart progress over time.

## Career match engine

| Model           | Purpose                                                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JobTarget`     | A posting: company, role, location, url, salary range, description, requirements/keywords JSON, seniority, status, notes                                                    |
| `MatchReport`   | A scored analysis: `score`, `verdict` enum, matched/gaps/strengths/suggestions/tailoredBullets/atsChecks JSON, `coverLetter`, `engine`, optional `jobTargetId` and `userId` |
| `ResumeVariant` | Tailored resume versions: `slug` unique, `targetRole`, `summary`, `sections`, `keywords`, `isDefault`                                                                       |

## Engagement & ops

| Model            | Purpose                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `ContactMessage` | Inbox: name, email, company, subject, message, budget, timeline, intent, `status` enum, ip/userAgent/referrer, `repliedAt` |
| `Subscriber`     | Newsletter opt-ins, `email` unique, `confirmed`                                                                            |
| `AnalyticsEvent` | First-party events: type, path, sessionId, visitorId, referrer, country, device, browser, duration, metadata               |
| `SiteSetting`    | Key/value JSON settings                                                                                                    |
| `MediaAsset`     | Uploaded media metadata                                                                                                    |

## Enums

`Role` · `AuthProvider` · `EmploymentType` · `SkillCategory` · `SkillLevel` · `ProjectStatus` ·
`ContentStatus` · `RoadmapStatus` · `GoalHorizon` · `ContributionKind` · `MessageStatus` ·
`MatchVerdict` · `AuditAction`

## Indexes

- `Experience(startDate)`, `Experience(published, order)`
- `Skill(category, order)`, `Skill(featured)`
- `Project(featured, order)`, `Project(status)`
- `Post(status, publishedAt)`, `Post(category)`
- `RoadmapItem(quarter, order)`, `RoadmapItem(status)`
- `CareerGoal(horizon, order)`
- `GithubSnapshot(username, capturedAt)`, `GithubRepo(stars)`, `GithubRepo(language)`
- `MatchReport(score)`, `MatchReport(createdAt)`
- `ContactMessage(status, createdAt)`
- `AnalyticsEvent(type, createdAt)`, `AnalyticsEvent(path)`, `AnalyticsEvent(sessionId)`
- `AuditLog(entity, entityId)`, `AuditLog(createdAt)`
- `RefreshToken(userId)`, `RefreshToken(expiresAt)`

## Workflow

```bash
npm run db:generate     # prisma generate
npm run db:push         # push schema (development)
npm run db:migrate      # create + apply a migration
npm run db:seed         # load database/seed/content.json + demo engagement records
npm run db:studio       # Prisma Studio
npm run db:deploy       # apply migrations in production (backend workspace)
```

The seed also creates believable engagement records — 5 contact messages across statuses,
3 subscribers, 240 analytics events over 30 days, 1 job target and 1 match report — so the
dashboard opens populated rather than empty.
