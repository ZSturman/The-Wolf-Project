# The Wolf Project — case-funding platform

The Wolf Project is an Access to Care Lifeline, an initiative under the non-profit SGT Canines that helps
families cover the upfront deposits required for emergency veterinary treatment, so dogs can stay in the
homes where they belong. This repository contains the web platform being built for it: public case
fundraising pages, an application and review workflow, a private family update portal, an admin
dashboard and public transparency reporting.

- **Live demonstration:** https://the-wolf-pack.vercel.app (sample data, nothing is stored or sent)
- **Official website:** https://yourdogcanstay.com

![Home page](docs/screenshots/home-desktop.png)

> **Status.** The Access to Care Lifeline is not yet fully operational. The public deployment runs in
> **demonstration mode**: cases, applications, clinics and donation figures are sample data, forms save
> only to the visitor's browser, and no payments are processed. Production capabilities exist in the code
> but are switched off until The Wolf Project approves them (see [Going live](#going-live)).

## What it does

| Area | Capability | Demonstration | Production |
|---|---|---|---|
| Cases | Status filters, search, progress, treatment timelines, clinic payments, Markdoc stories | Sample cases | Ready |
| Intake | Three-step application with validation, review and consent | Browser-only | Built — off until `INTAKE_ENABLED=true` |
| Admin | Dashboard, review queue (approve/decline/notes), case and story editors, settings | Open sandbox | Built — Firebase sign-in + `admin` role |
| Approval | Approving an application creates a draft case and a private family portal link | ✓ | ✓ |
| Family portal | Token-gated page for families to post updates | Sample link | Built |
| Transparency | KPI tiles, monthly giving chart with table view, status breakdown, allocation, payments ledger | Sample figures | Ready |
| Giving | Simulated gifts that update progress and dashboards | Simulated, no payment fields | Link to an external donation form when configured; the platform never processes payments |
| Stories | Categories, Markdoc articles, RSS | Sample articles | Ready |
| Not yet built | Email notifications, photo uploads for cases, receipts | — | Planned |

| | |
|---|---|
| ![Case page](docs/screenshots/cases-juniper-desktop.png) | ![Transparency dashboard](docs/screenshots/transparency-desktop.png) |
| ![Admin dashboard](docs/screenshots/admin-desktop.png) | ![Review queue](docs/screenshots/admin-applications-desktop.png) |

<p>
  <img src="docs/screenshots/home-mobile.png" alt="Home page on a phone" width="250">
  <img src="docs/screenshots/apply-mobile.png" alt="Application form on a phone" width="250">
</p>

## Modes

| | Demonstration (default) | Development | Production |
|---|---|---|---|
| Config | none | `DATA_BACKEND=firestore` | `DATA_BACKEND=firestore SITE_MODE=production` |
| Data | Sample dataset in the repo, read-only | Firestore **emulator** | Real Firestore project (`ALLOW_REMOTE_FIREBASE=true`) |
| Interactive features | Browser sandbox (`localStorage`), resettable | API → emulator | API → Firestore |
| Server writes | Rejected (403) by `proxy.ts` | Allowed | Allowed, admin-gated; intake behind `INTAKE_ENABLED` |
| Admin access | Open sandbox | Emulator users | Firebase Auth + `admin` custom claim |
| Banner / indexing | Yellow "Demonstration mode", `noindex` | Blue "Development mode", `noindex` | None; indexable |

## Architecture

```
app/(site)/…          public pages (server components read the repository)
app/admin/…           admin UI; talks to the browser sandbox or the admin API
app/api/…             admin actions, intake, portal, health
proxy.ts              rejects every non-GET /api request unless DATA_BACKEND=firestore
lib/data/mode.ts      site mode and production feature gates
lib/domain/           pure, unit-tested rules: validation (Zod), actions, metrics
lib/data/             Repository interface → demo (read-only) | Firestore
lib/sandbox/          browser sandbox store + overlay hook for public pages
data/organisation.ts  The Wolf Project's mission, story, principles (real content)
data/demo/            deterministic sample dataset for the demonstration
```

The same pure functions in `lib/domain/actions.ts` (`submitApplication`, `reviewApplication`,
`upsertCase`, `recordSimulatedDonation`, …) run in the browser sandbox and behind the authenticated
API, so the business rules are written and tested once. Public pages are prerendered; a small
`useOverlay` hook swaps in the visitor's sandbox copy after hydration so demo edits appear on public
pages without a server.

**Stack:** Next.js 16 (App Router, React 19), TypeScript, Zod 4, Tailwind CSS 4, Markdoc, Firebase
Admin/Auth (Firestore), Vitest, Playwright, axe-core, GitHub Actions, Vercel.

## Getting started

Requirements: Node.js 20.9+ (CI uses 22). Development mode also needs the Firebase CLI and Java 11+.

```bash
npm ci
npm run dev                  # http://localhost:3000 — demonstration mode
```

Development mode against the emulators:

```bash
npm run emulators            # terminal 1: Auth :9099, Firestore :8080
npm run seed:emulator        # terminal 2: sample data + admin@example.com / editor@example.com
npm run dev:connected        # terminal 2: http://localhost:3000/admin
```

## Testing

```bash
npm run lint && npm run typecheck
npm test                          # unit: rules, dataset, server boundary, mode gates, repo hygiene
npm run test:integration          # API routes against the Firebase emulators
npm run build && npm run test:e2e # Playwright: routes, workflows, security, axe accessibility
```

| Suite | Count | Covers |
|---|---|---|
| Unit | 41 | Validation, state transitions, metrics, dataset integrity, proxy and handler refusal in demo mode, production intake gate, no secrets/personal paths in tracked files |
| Integration | 5 | Firestore repository, intake validation, admin-role enforcement, approval → portal, server-enforced intake closure |
| End-to-end | 170 | Every route on desktop/mobile Chromium + Firefox and WebKit smoke; full apply → approve → portal flow; simulated giving; admin CRUD; no network writes; headers; overflow; axe WCAG 2.1 AA on 15 pages; keyboard navigation |

## Security and privacy

- **Demonstration isolation:** `proxy.ts` rejects all API writes; route handlers also refuse in demo
  mode; forms write only to `localStorage`; giving has no payment fields; sample data is labelled.
- **Admin authorisation:** verified Firebase ID token *and* the `admin: true` custom claim, with revoked
  tokens rejected. `scripts/grant-admin.ts` grants or revokes the role.
- **Personal data:** applications are never part of public reads; the portal API returns no contact
  details and compares tokens in constant time; production intake needs an explicit flag.
- **Input handling:** shared Zod schemas, body-size caps, rate limiting, a honeypot, sanitised Markdoc links.
- **Headers:** strict CSP (no third-party origins, no `unsafe-eval` in production), `frame-ancestors 'none'`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`; `noindex` outside production.
- **Firestore rules** deny all direct client access. The seed script refuses to run outside the emulator.
- CI runs `npm audit --omit=dev --audit-level=high` and a repository hygiene test.

See [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

## Going live

Nothing below is enabled. Each step needs The Wolf Project's approval.

1. **Firebase:** use the existing project; disable public self-registration; remove unused test
   accounts; create a new service-account key and store it only as Vercel *Sensitive* variables.
2. **Configuration:** `DATA_BACKEND=firestore`, `SITE_MODE=production`, `ALLOW_REMOTE_FIREBASE=true`,
   Firebase identifiers, `NEXT_PUBLIC_SITE_URL`.
3. **Data:** archive or migrate the old prototype documents still in Firestore (documents that don't
   match the current schema are skipped, not deleted); confirm settings (intake starts closed, $40,000
   launch goal, allocation percentages).
4. **Admins:** `npx tsx scripts/grant-admin.ts <email> --confirm-production` for each administrator.
5. **Privacy & intake:** publish a privacy notice, agree retention for applications, then set
   `INTAKE_ENABLED=true` and open intake in admin settings.
6. **Giving:** set `NEXT_PUBLIC_DONATION_URL` to the organisation's existing donation form. Payments
   stay with that provider.
7. **Before launch:** email notifications for new applications, photo uploads for cases, a shared rate
   limiter, and session cookies for admin.

## Demonstration data

`data/demo/` holds ten sample cases, five sample clinics, eight sample articles, eight synthetic
applications (`example.com` emails, `555-01xx` phones) and ~750 simulated donations generated by a seeded
PRNG, so figures are identical on every machine. Reset the demo with **Reset demo data** in the banner or
admin dashboard. See [data/demo/README.md](data/demo/README.md).

## Licence

The software is released under the [MIT licence](LICENSE). The Wolf Project's name, logo, photographs and
organisational content are **excluded** and remain the organisation's property — see [NOTICE.md](NOTICE.md).
