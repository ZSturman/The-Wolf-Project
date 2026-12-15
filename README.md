# Tallgrass Lifeline — fictional emergency vet-care platform

> **Unofficial software demonstration.** Tallgrass Lifeline is a fictional organisation created for a
> portfolio project. This site is not operated, endorsed or authorised by any charity, animal-welfare
> organisation or veterinary practice. Every clinic, dog, family, application, donation and place name
> is invented. The public deployment cannot accept money, applications or personal information.

**Live demo:** https://the-wolf-pack.vercel.app

A Next.js application that models the software an emergency veterinary assistance fund could run on:
public case fundraising pages, a validated multi-step intake form, an admin review queue that turns
approved applications into cases, a private tokenised family portal, and a public transparency
dashboard. Every workflow is interactive in the public demo — and every change stays in the visitor's
own browser.

![Home page](docs/screenshots/home-desktop.png)

## Features

| Area | What it demonstrates |
|---|---|
| **Cases** | Status filters, search, funding progress, treatment timelines, clinic payments, Markdoc stories |
| **Intake** | Three-step form with per-step Zod validation, accessible error summaries, review and consent, sample-data fill |
| **Admin** | Dashboard with chart, review queue (notes, approve/decline), case and journal editors with live preview, settings with validated fund allocation |
| **Approval workflow** | Approving an application creates a draft case and a private family-portal link |
| **Family portal** | Token-gated page where a family posts updates that appear in the admin record |
| **Simulated giving** | Amount/frequency/case only — no payment or personal fields — updates progress, auto-marks funded cases and refreshes the dashboard |
| **Transparency** | KPI tiles, stacked monthly giving chart with hover and table view, status breakdown, allocation bar, payments ledger |
| **Journal** | Category filters, Markdoc articles, RSS feed |

| | |
|---|---|
| ![Case page](docs/screenshots/cases-juniper-desktop.png) | ![Transparency dashboard](docs/screenshots/transparency-desktop.png) |
| ![Admin dashboard](docs/screenshots/admin-desktop.png) | ![Review queue](docs/screenshots/admin-applications-desktop.png) |

<p>
  <img src="docs/screenshots/home-mobile.png" alt="Home page on a phone" width="260">
  <img src="docs/screenshots/apply-mobile.png" alt="Application form on a phone" width="260">
</p>

## Technology

- **Next.js 16** (App Router, React 19, server components, `proxy.ts`)
- **TypeScript** in strict mode, **Zod 4** schemas shared by browser and server
- **Tailwind CSS 4** with a token-based design system (WCAG AA text contrast)
- **Markdoc** for stories and articles (no raw HTML; external links sanitised)
- **Firebase Admin** (Firestore + Auth) for the optional connected mode, emulator-first
- **Vitest**, **Playwright** (Chromium, Firefox, WebKit, mobile) and **axe-core**
- **GitHub Actions** CI; **Vercel** hosting

## Architecture

```
app/(site)/…          public pages (server components read the repository)
app/admin/…           admin UI (client) — talks to an AdminDataSource
app/api/…             connected-mode API: admin actions, intake, portal, health
proxy.ts              rejects every non-GET /api request unless DATA_BACKEND=firestore
lib/domain/           pure, unit-tested rules: validation, actions, metrics
lib/data/             Repository interface → demo (in-repo, read-only) | Firestore
lib/sandbox/          browser sandbox (localStorage) + overlay hook for public pages
data/demo/            deterministic synthetic dataset and money generator
```

**Two runtime modes**

| | Demo (default, public) | Connected (local development) |
|---|---|---|
| Server data | Deterministic in-repo dataset, read-only | Firestore (emulator by default) |
| Interactive features | Browser sandbox in `localStorage` | API routes → Firestore |
| Admin access | Open; changes stay in the browser | Firebase Auth + `admin: true` custom claim |
| Writes reaching the server | None — `proxy.ts` returns 403 | Validated, rate-limited, admin-gated |

The same pure functions in `lib/domain/actions.ts` (`submitApplication`, `reviewApplication`,
`upsertCase`, `recordSimulatedDonation`, …) power both modes, so the business rules are written and
tested once. Public pages are statically prerendered from the seed; a small `useOverlay` hook swaps in
the visitor's sandbox copy after hydration, so admin edits appear on public pages without a server.

## Getting started

Requirements: Node.js 20.9+ (CI uses 22), npm. Connected mode additionally needs the Firebase CLI and Java 11+.

```bash
npm ci
npm run dev            # http://localhost:3000 — demo mode, no configuration needed
```

### Connected mode (Firestore + Auth emulators)

```bash
npm run emulators            # terminal 1: Auth :9099, Firestore :8080
npm run seed:emulator        # terminal 2: loads the demo dataset + creates users
npm run dev:connected        # terminal 2: http://localhost:3000/admin
```

The seed script creates `admin@example.com` (with the admin claim) and `editor@example.com`
(without it, to demonstrate authorisation). The password is `SEED_ADMIN_PASSWORD` or a documented
local default. Connected mode refuses to use a real Firebase project unless
`ALLOW_REMOTE_FIREBASE=true` is set deliberately.

## Configuration

Copy `.env.example` to `.env.local` only if you need to change defaults. **The demo needs no
environment variables.** Never set `DATA_BACKEND=firestore` on a public deployment.

| Variable | Purpose |
|---|---|
| `DATA_BACKEND` | `demo` (default) or `firestore` |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and RSS |
| `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST` | Emulator endpoints (set by the npm scripts) |
| `FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_*` | Firebase project identifiers (connected mode) |
| `ALLOW_REMOTE_FIREBASE`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Only for an intentional real project; not needed for the emulators |

## Demonstration data

`data/demo/` contains ten fictional dogs, five fictional clinics, eight journal posts, eight
synthetic applications and ~750 simulated donations. Money is generated by a seeded PRNG
(`mulberry32`, fixed reference date), so the dashboard is identical on every machine. Tests verify
determinism, referential integrity, that each case's raised amount equals its donations, that
contact details use `example.com` and `555-01xx`, and that no real organisation is referenced.
See [data/demo/README.md](data/demo/README.md).

**Resetting:** in the browser, use *Reset demo data* in the banner or admin dashboard (clears the
`tallgrass-demo-sandbox` localStorage key). In connected mode, rerun `npm run seed:emulator`.

## Testing

```bash
npm run lint && npm run typecheck
npm test                     # Vitest unit tests (domain rules, dataset, server boundary)
npm run test:integration     # API routes against Firestore/Auth emulators
npm run build && npm run test:e2e   # Playwright: routes, workflows, security, axe a11y
```

| Suite | Coverage |
|---|---|
| Unit (37) | Validation, state transitions, metrics, dataset integrity, proxy and route-handler refusal in demo mode |
| Integration (5) | Firestore repository, intake validation, admin-claim enforcement, approval → portal, server-enforced intake closure |
| End-to-end (170 across 4 browser projects) | Every route, navigation, filters, full apply → approve → portal flow, simulated giving, admin CRUD, settings validation, no network writes, headers, overflow, axe WCAG 2.1 AA |

## Security and privacy

- **No collection in the demo.** `proxy.ts` rejects all API writes with 403; route handlers also
  refuse in demo mode (defence in depth); forms write only to `localStorage`; giving has no payment fields.
- **Admin authorisation** requires a verified Firebase ID token *and* the `admin: true` custom claim.
- **Private data separation.** Public reads never include applications; the portal API returns no
  contact details and compares tokens in constant time.
- **Validation** with shared Zod schemas, body size caps, rate limiting and a honeypot on public endpoints.
- **Headers:** strict CSP (no `unsafe-eval` in production, no third-party origins), `frame-ancestors 'none'`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex`, `robots.txt` disallow.
- **Firestore rules** deny all direct client access; the seed script refuses to run outside the emulator
  without explicit flags and never overwrites a project that already holds applications.

See [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md) for the December 2026 review.

## Deployment

Pushing to `main` deploys to Vercel through the GitHub integration. No environment variables are
required; the deployment runs in demo mode. Verify after deploying:

```bash
curl -s https://the-wolf-pack.vercel.app/api/health            # {"mode":"demo","writesEnabled":false}
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://the-wolf-pack.vercel.app/api/applications   # 403
E2E_BASE_URL=https://the-wolf-pack.vercel.app npx playwright test tests/e2e/security.spec.ts --project=desktop-chromium
```

## Known limitations

- The demo sandbox is per-browser; nothing is shared between visitors (by design).
- Connected mode is intended for local emulators; it has no email delivery, file uploads or payments.
- The in-memory rate limiter is per server instance; a production deployment would need a shared store.
- Illustrations are generated SVG portraits rather than photography.

## Possible future work

- Server-side sessions for admin (HTTP-only cookies) instead of bearer tokens in connected mode
- Audit log of admin actions; role granularity beyond a single admin claim
- Stripe test-mode integration behind the same simulated-giving interface
- Visual regression tests for the screenshots above

## Licence and assets

All code, copy and illustrations in the current tree were written for this project. No licence file is
included yet, so the default is all rights reserved. Third-party packages are used under their own
(MIT/Apache-2.0/OFL) licences; fonts are Manrope and Newsreader via Fontsource (SIL Open Font License).
