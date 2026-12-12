# Security policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅        |
| < 1.0   | ❌        |

## Reporting a vulnerability

**Do not open a public issue.** Email **onosocobo124@gmail.com** with:

- a description and impact assessment,
- reproduction steps or a proof of concept,
- affected routes, endpoints or versions,
- any suggested remediation.

You will receive an acknowledgement within 72 hours. Please allow reasonable time for a
fix before public disclosure. Coordinated disclosure is appreciated and credited in the
release notes unless you prefer anonymity.

## Scope

In scope: authentication and session handling, authorization on admin routes, injection
(SQL, command, XSS), SSRF in the GitHub/AI/webhook fetchers, rate-limit bypass, secret
exposure, insecure cookie configuration, dependency vulnerabilities with a reachable path.

Out of scope: volumetric DoS, social engineering, physical access, issues requiring a
already-compromised host, missing best-practice headers with no demonstrable impact,
and findings against third-party services (GitHub, Clerk, Sanity, Resend, Vercel).

## Built-in protections

- helmet security headers; explicit CORS allow-list; `X-Frame-Options: SAMEORIGIN`.
- zod validation at every HTTP boundary; 2MB JSON body limit.
- bcrypt(12) password hashing; short-lived HS256 access tokens; refresh tokens stored
  **hashed**, rotated on use, with reuse detection that revokes the whole family.
- httpOnly, sameSite=lax refresh cookies; `secure` in production.
- Role guards on all admin mutations; audit log for every create/update/delete/login/sync.
- Global, auth and contact rate limits; contact honeypot instead of a third-party CAPTCHA.
- Secrets are server-only; `NEXT_PUBLIC_*` is the sole client-exposed surface.
- `.env` gitignored; `.env.example` contains no real credentials.
- Non-root Docker users (uid 1001); minimal Alpine bases.
- CodeQL `security-extended` weekly and on PRs; dependabot weekly.
- Third-party analytics load only after explicit consent.

## Deployment hardening checklist

1. Rotate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (32+ random characters, distinct).
2. Change `ADMIN_PASSWORD` from the seeded default.
3. Restrict `CORS_ORIGINS` to your real web origin.
4. Serve the API over HTTPS; set `TRUST_PROXY=true` behind a proxy.
5. Use a strong database password and TLS (`DB_SSL=true`) for managed Postgres.
6. Scope `GITHUB_TOKEN` to `public_repo` + `read:user` only.
7. Keep `SANITY_API_TOKEN`, `RESEND_API_KEY`, `SMTP_PASSWORD` and `AI_API_KEY` server-side.
8. Rotate any secret that was ever committed, even briefly.

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
