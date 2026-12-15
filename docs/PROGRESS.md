# Remediation progress log

Resumable record for the December 2026 remediation and portfolio release.
Newest entries at the bottom of each section. Verified = actually executed and observed.

## Context (verified 2026-12-14)

- Next.js 16.2 App Router, React 19, Tailwind 4, Firebase Admin (Firestore/Auth), Cloudinary, Markdoc.
- Deployed by the Vercel GitHub integration: every push to `main` creates a Production
  deployment; public alias `https://the-wolf-pack.vercel.app` (repo homepage field).
- The original build copied text, photos, logo and merchandise images from a real charity's
  website (see the deleted `public/assets/source-manifest.json` in history). It was publicly
  reachable, indexable, and its `/apply` intake wrote to a real Firestore project.
- Release work happens on branch `release/unofficial-demo` and is pushed to `origin/main`.
  Local `main` (and `archive/local-workspace-audit-docs`) holds unpublished workspace-audit
  documentation commits containing personal filesystem paths; deliberately not pushed.

## Security findings

| # | Finding | Status |
|---|---|---|
| S1 | Public `/apply`, `/api/applications/upload`, `/api/subscribe`, `/api/portal` accepted writes on the live site | Fixed: `proxy.ts` returns 403 for every non-GET `/api` request unless `DATA_BACKEND=firestore` (verified live) |
| S2 | Any signed-in Firebase user passed admin checks; email/password self-signup is enabled on the project | Fixed in code: admin custom claim required. Owner action: disable self-signup in Firebase console |
| S3 | `/api/applications/upload` had no auth (anonymous Cloudinary uploads) | Blocked by S1 fix; removed from demo mode |
| S4 | Newsletter route logged email addresses to server logs and reported success when unconfigured | Blocked by S1 fix; route rewritten |
| S5 | Real organisation's name, logo, photos, copy and merch presented as if official | In progress: fictional rebrand |
| S6 | Unpublished local commit contains personal paths / Notion links | Not pushed |

Real submissions check (aggregate counts only, no contents read): production Firestore has
collections `cases`(5) `posts`(5) `singletons`(3); no `applications` collection exists → zero
stored applications. Cloudinary folder `wolf-applications` holds 0 files. Two Firebase Auth
password users (created April 2026), neither with admin claim. Newsletter emails could only
have reached Vercel runtime logs (short retention, not accessible from this session).

## Timeline

- Hotfix `123042d` pushed to `main`, deployed, verified: 8 write endpoints → 403 on production.
- Rebuilt as fictional "Tallgrass Lifeline" (branch `release/unofficial-demo`): removed all copied
  third-party copy/images/logo, new data layer (demo repository + optional Firestore), browser
  sandbox, deterministic dataset, redesigned UI, admin rebuilt on shared domain actions.
- Bugs found and fixed during testing: mobile overflow from sr-only labels escaping scroll
  containers; confirm dialog wider than phone viewport; non-admin saw infinite loading;
  Firestore rejected undefined optional fields; double Firestore settings() across route bundles;
  approval notice cleared by refetch; axe contrast/label/dl findings.

## Verified test results (2026-12-14)

| Suite | Result |
|---|---|
| `npm run lint`, `npm run typecheck` | pass |
| `npm test` (Vitest unit) | 37/37 pass |
| `npm run test:integration` (Firestore+Auth emulators) | 5/5 pass |
| `npm run test:e2e` (desktop Chromium, Pixel 7, Firefox smoke, iPhone 14 WebKit smoke) | 170/170 pass |
| Connected-mode browser check (emulators): sign-in, non-admin denied, approve, portal, public case | pass (manual script) |

## Release (2026-12-14)

- Pushed to `origin/main` (`b9b4f53`, then fix `aa42c74`); Vercel production deployment succeeded.
- CI (lint/typecheck/unit/build/audit, emulator integration, Playwright) green on both commits.
- Live verification: `/api/health` reports demo mode; all API writes 403; full Playwright suite
  (170 tests, 4 browser projects) passes against https://the-wolf-pack.vercel.app.
- Live-only bug found and fixed: `/api/admin` returned 500 on Vercel (eager Firebase Admin import).

## Owner decisions outstanding

See docs/SECURITY_REVIEW.md "Owner actions recommended": disable Firebase self-signup or delete the
old project, remove/rotate unused Vercel credentials, decide on history rewrite, repo/alias rename,
choose a licence. Local `main` still holds unpublished audit-doc commits (not pushed by design).

## Restoration as The Wolf Project (2026-12-14, second pass)

Owner clarified they are affiliated with The Wolf Project and the platform is built for it.

- Restored name, logo, palette, mission, Wolf's story and photos (`data/organisation.ts`, `public/`).
  Left out: AI-generated condition diagrams (misspelled anatomy labels), merch photos, and a photo of a
  different dog with identifiable people whose provenance is unclear.
- Sample data kept for demonstration mode and labelled ("Sample" badges, notices, banner).
- Added explicit site modes (demo / development / production) and production gates
  (`INTAKE_ENABLED`, `NEXT_PUBLIC_DONATION_URL`), production defaults, `scripts/grant-admin.ts`.
- Vercel: removed FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL, CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET, KIT_API_KEY, KIT_FORM_ID from all environments. Public config left.
- Repo: local `main` reset to `origin/main`; unpublished audit docs preserved on local branch
  `private/workspace-audit-docs` and in git-ignored `docs/private/`; pre-push hook blocks private
  branches and personal paths.
- MIT LICENSE for code; NOTICE.md excludes organisation assets.
- Tests: unit 41, integration 5, e2e 170 — all passing locally.
