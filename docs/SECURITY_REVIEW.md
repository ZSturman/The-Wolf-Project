# Security and privacy review — December 2026

Scope: the public deployment, the application source, Git history and the configured backend
services. Personal data was not read: checks of stored records used aggregate counts only.

## Starting point

The earlier prototype reused the name, logo, photographs, merchandise images and much of the copy of
a real charity's public website, and was publicly reachable and indexable. It could reasonably have been
mistaken for the organisation's own site, and its forms were live.

## Findings and resolutions

| # | Severity | Finding | Resolution |
|---|---|---|---|
| 1 | Critical | Public intake form, family portal, image upload and newsletter endpoints accepted data on the live site and wrote to a real Firestore project / image host | Hotfix deployed first: `proxy.ts` rejects all API writes (403) unless `DATA_BACKEND=firestore`; verified on production. The rebuilt demo stores interactions only in the visitor's browser |
| 2 | Critical | Admin APIs accepted any signed-in Firebase user; public email/password sign-up was enabled on the project, so anyone could create an account and edit content or read applications | Admin routes now require a verified token *and* the `admin: true` custom claim (`checkRevoked` enabled). Integration tests prove a non-admin account is refused. The public demo no longer uses Firebase at all |
| 3 | High | Application upload endpoint had no authentication (anonymous uploads to the image host) | Endpoint removed; uploads are not part of the demo |
| 4 | High | Newsletter route logged submitted email addresses to server logs and reported success when the provider was unconfigured | Route removed; no email collection exists |
| 5 | High | Organisation impersonation and third-party branding/photos/copy | Replaced with an original fictional brand, original copy and generated SVG illustrations; permanent disclaimer banner; `noindex` metadata, `X-Robots-Tag` and `robots.txt`; tests fail if the original organisation's name appears |
| 6 | High | Dependency advisories (Next.js critical; Firebase, Zod and transitive high) | Upgraded to Next 16.5.1, firebase 13.5, firebase-admin 14.6, Zod 4.6; `npm audit --omit=dev` reports 0 vulnerabilities and CI fails on new high-severity advisories |
| 7 | Medium | Closed intake enforced only in the UI; short descriptions accepted by the API; malformed JSON caused 500s; settings singleton exposed an `apiKey` field publicly | Shared Zod schemas enforce intake state and validation server-side; malformed bodies return 400; settings no longer contain credentials and applications are never part of public reads |
| 8 | Medium | No security headers | Strict CSP without third-party origins or `unsafe-eval` (production), `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; portal pages send `no-referrer` |
| 9 | Low | Unpublished local documentation commits contained absolute personal filesystem paths and private workspace links | Not pushed. Kept on the local `main` and `archive/local-workspace-audit-docs` branches only |

## Were real submissions received?

Checked on 14 December 2026 with aggregate queries only (no record contents were read or exported):

- Firestore contained `cases` (5), `posts` (5) and `singletons` (3). **No `applications` collection
  existed — zero stored applications.**
- The image host's applicant-upload folder contained **0 files**.
- Two password accounts existed in Firebase Authentication (created April 2026), neither with an admin
  claim — consistent with the developer's own test accounts.
- The newsletter route only wrote addresses to Vercel runtime logs (Kit was never configured). Those
  logs have short retention and were not accessible during this review, so submissions there cannot be
  ruled out; any would have expired.

## Owner actions recommended

1. In the Firebase console for the old project, disable public email/password sign-up (or delete the
   project if it is no longer needed) and remove the two test accounts if they are not yours.
2. Remove the unused Firebase service-account and image-host credentials from the Vercel project's
   environment variables, then rotate (or delete) that service-account key and image-host API secret.
3. Decide whether to rewrite Git history: earlier commits still contain the third-party images and copy.
   This requires a force-push and was not done without approval.
4. Consider renaming the repository and the `the-wolf-pack` Vercel alias, which still echo the original
   organisation's name.
