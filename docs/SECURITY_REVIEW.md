# Security and privacy review — December 2026

Scope: the public deployment, the application source, Git history, Vercel configuration and the
Firebase and Cloudinary services used by the earlier prototype. Stored records were checked with
aggregate counts only; no personal data was read or exported.

## Findings and resolutions

| # | Severity | Finding | Resolution |
|---|---|---|---|
| 1 | Critical | The public intake form, family portal, image upload and newsletter endpoints accepted data on the live demonstration and wrote to the production Firestore project and image host | `proxy.ts` rejects all API writes (403) unless the server runs in a connected mode; deployed and verified first. Demonstration interactions stay in the visitor's browser |
| 2 | Critical | Admin APIs accepted any signed-in Firebase account, and email/password self-registration is enabled on the Firebase project | Admin routes require a verified token **and** the `admin: true` custom claim (revoked tokens rejected); integration tests prove a non-admin account is refused. The demonstration does not use Firebase |
| 3 | High | Applicant upload endpoint had no authentication | Removed |
| 4 | High | Newsletter route logged email addresses and reported success when unconfigured | Removed |
| 5 | High | Demonstration data could be mistaken for the charity's real cases and finances | Permanent "Demonstration mode" banner, "Sample" badges on cases, clinics, figures and articles, `noindex`, links to the official website; canonical URLs never point at the official domain from the demo |
| 6 | High | Dependency advisories (Next.js critical; Firebase, Zod and transitive high) | Upgraded; `npm audit --omit=dev` reports 0 vulnerabilities; CI fails on new high-severity advisories |
| 7 | High | Unused production credentials stored in Vercel (Firebase service-account key, Cloudinary API key/secret, Kit) | Removed from all Vercel environments on 14 December 2026. Rotation recommended (below) |
| 8 | Medium | Closed intake enforced only in the UI; weak server validation; malformed JSON caused 500s | Shared Zod schemas enforce rules server-side; production intake also needs `INTAKE_ENABLED=true` |
| 9 | Medium | No security headers | Strict CSP, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; portal pages send `no-referrer` |
| 10 | Low | Local documentation commits contained personal filesystem paths and private workspace links | Never pushed; kept on a local-only branch and git-ignored folder. A pre-push hook and a CI hygiene test block such content |

## Were real submissions received?

No stored applications were found: production Firestore had no `applications` collection, and the image
host's applicant folder held 0 files. The prototype's newsletter route could only have written addresses
to short-retention Vercel runtime logs, which were not accessible and would have expired.

## Firebase test accounts

Two email/password accounts exist, both created on 18 April 2026 during development and last used in
April 2026:

- a generic demonstration administrator account, and
- an account belonging to the developer.

Neither has the admin claim, so neither can use the current admin API. Neither password appears in the
repository. **Historical concern:** until the December 2026 fix, *any* signed-in account had full admin
access on the live prototype, and self-registration was open — so anyone could have created an account
with the same power. No applications were ever stored, so no applicant data was exposed. **Current
concern:** low, but the generic demo account has an unknown, possibly shared password and should be
deleted, and self-registration should be disabled before production use.

## Services needed for production

| Service | Needed? | Notes |
|---|---|---|
| Firebase Authentication | Yes | Admin sign-in. Disable self-registration; grant `admin` role explicitly |
| Cloud Firestore | Yes | Cases, applications, settings. Contains old prototype documents (left in place; skipped by the app) |
| Cloudinary | Not currently | The platform has no upload feature yet. Keep the account dormant if photo uploads may use it later; Firebase Storage is an alternative |
| Kit (newsletter) | No | Never configured; no longer referenced |

## Credentials to rotate

Both were stored in Vercel and in local development files for several months. There is no evidence of
exposure, but they have been removed from Vercel and should be replaced before any production use:

1. **Firebase service-account key** — create a new key, delete the old key in Google Cloud IAM, and store
   the new key only as Vercel *Sensitive* variables when production is enabled.
2. **Cloudinary API secret** — regenerate in the Cloudinary console (or delete the key if uploads won't use Cloudinary).

The Firebase web API key and project identifiers left in Vercel are public configuration, not secrets.

## Owner decisions outstanding

- Delete the generic demonstration admin account and disable Firebase self-registration.
- Rotate the two credentials above.
- Decide what to do with the old prototype documents in Firestore (archive, migrate or delete).
- Confirm that The Wolf Project's photographs and copy used on the platform are approved for this use.
