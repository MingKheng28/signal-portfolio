# Entity relationship diagram

27 models · 13 enums · PostgreSQL 16 · Prisma 6.
Authoritative source: `backend/prisma/schema.prisma`.

```mermaid
erDiagram
    User ||--o{ RefreshToken : "issues"
    User ||--o{ AuditLog : "acts"
    User ||--o{ Post : "authors"
    User ||--o{ MatchReport : "owns"

    Profile ||--o{ SocialLink : "has"

    JobTarget ||--o{ MatchReport : "produces"

    User {
        string id PK
        string email UK
        string name
        string passwordHash
        enum role
        enum provider
        string externalId UK
        datetime lastLoginAt
    }
    RefreshToken {
        string id PK
        string tokenHash UK
        string userId FK
        datetime expiresAt
        datetime revokedAt
    }
    AuditLog {
        string id PK
        string userId FK
        enum action
        string entity
        string entityId
        json metadata
    }
    Profile {
        string id PK "singleton"
        string fullName
        string headline
        string tagline
        string summary
        string longBio
        string role
        int yearsOfExp
        string email
        string githubHandle
        json languages
        json values
        json nowItems
    }
    SocialLink {
        string id PK
        string profileId FK
        string platform
        string url
        int order
        bool visible
    }
    Experience {
        string id PK
        string company
        string role
        enum employment
        datetime startDate
        datetime endDate
        bool current
        json highlights
        json metrics
        json stack
        int order
    }
    Education {
        string id PK
        string institution
        string degree
        string field
        datetime startDate
        datetime endDate
    }
    Skill {
        string id PK
        string name UK
        string slug UK
        enum category
        enum level
        int proficiency
        float years
        json evidence
        bool featured
    }
    Project {
        string id PK
        string slug UK
        string title
        string tagline
        enum status
        bool featured
        string repoUrl
        json stack
        json tags
        json metrics
        json architecture
        int stars
        int forks
    }
    Post {
        string id PK
        string slug UK
        string title
        string content
        enum status
        string authorId FK
        datetime publishedAt
        int views
    }
    Series {
        string id PK
        string slug UK
        string title
    }
    Certification {
        string id PK
        string name
        string issuer
        string credentialId
        datetime issuedAt
        datetime expiresAt
    }
    RoadmapItem {
        string id PK
        string title
        string quarter
        enum status
        int progress
        json skills
        json resources
        json outcomes
    }
    CareerGoal {
        string id PK
        string title
        enum horizon
        enum status
        int progress
        json milestones
        json metrics
    }
    OpenSourceContribution {
        string id PK
        string repo
        string repoUrl
        enum kind
        string state
        datetime mergedAt
    }
    GithubSnapshot {
        string id PK
        string username
        int publicRepos
        int totalStars
        json languages
        json specializations
        json activity
        json score
        datetime capturedAt
    }
    GithubRepo {
        string id PK
        bigint githubId UK
        string name
        string language
        int stars
        int forks
        int qualityScore
        datetime pushedAt
    }
    JobTarget {
        string id PK
        string company
        string role
        string description
        json keywords
        json requirements
        enum status
    }
    MatchReport {
        string id PK
        string jobTargetId FK
        string userId FK
        int score
        enum verdict
        json matched
        json gaps
        json atsChecks
        string engine
    }
    ResumeVariant {
        string id PK
        string slug UK
        string targetRole
        json sections
        json keywords
        bool isDefault
    }
    ContactMessage {
        string id PK
        string name
        string email
        string subject
        string message
        enum status
        datetime repliedAt
    }
    Subscriber {
        string id PK
        string email UK
        bool confirmed
    }
    AnalyticsEvent {
        string id PK
        string type
        string path
        string sessionId
        string visitorId
        int duration
    }
    Testimonial {
        string id PK
        string author
        string quote
        bool featured
    }
    SiteSetting {
        string key PK
        json value
    }
    MediaAsset {
        string id PK
        string filename
        string url
        string mimeType
        int sizeBytes
    }
```

## Relationship rules

| Relation                  | On delete | Reason                                            |
| ------------------------- | --------- | ------------------------------------------------- |
| `User → RefreshToken`     | CASCADE   | Sessions die with the account                     |
| `User → AuditLog`         | SET NULL  | Keep the audit trail even if the actor is removed |
| `User → Post`             | SET NULL  | Published writing survives author deletion        |
| `User → MatchReport`      | SET NULL  | Reports are historical records                    |
| `Profile → SocialLink`    | CASCADE   | Links belong to the profile                       |
| `JobTarget → MatchReport` | CASCADE   | A report without its posting is meaningless       |

Standalone collections (`Experience`, `Skill`, `Project`, `Certification`, `RoadmapItem`,
`CareerGoal`, `OpenSourceContribution`, `Testimonial`, `GithubSnapshot`, `GithubRepo`,
`ContactMessage`, `Subscriber`, `AnalyticsEvent`, `ResumeVariant`, `SiteSetting`, `MediaAsset`)
have no foreign keys — they are independently editable through the dashboard.

## Enums

`Role` · `AuthProvider` · `EmploymentType` · `SkillCategory` · `SkillLevel` · `ProjectStatus` ·
`ContentStatus` · `RoadmapStatus` · `GoalHorizon` · `ContributionKind` · `MessageStatus` ·
`MatchVerdict` · `AuditAction`

## JSON columns

Flexible lists that do not warrant their own table: `highlights`, `metrics`, `stack`, `tags`,
`evidence`, `architecture`, `resources`, `outcomes`, `milestones`, `skills`, `languages`,
`interests`, `values`, `funFacts`, `nowItems`, `activity`, `specializations`, `score`,
`matched`, `gaps`, `strengths`, `suggestions`, `tailoredBullets`, `atsChecks`, `sections`,
`keywords`, `metadata`.

Every JSON column has a `@default("[]")` or `@default("{}")` so a new row is never null-shaped.
