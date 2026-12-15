# Portfolio notes

## Short description

**Tallgrass Lifeline** — a full-stack Next.js platform for a fictional emergency veterinary-care fund:
case fundraising pages, a validated intake workflow, an admin review queue that turns approved
applications into cases, a token-gated family portal and a public transparency dashboard. The public
demo is fully interactive yet cannot collect data — a request proxy blocks every server write and all
changes live in a resettable browser sandbox. Built with Next.js 16, TypeScript, Zod, Tailwind CSS and
Firebase (emulator-first), with 200+ automated unit, integration, end-to-end and accessibility tests.

## One-liner

A sandboxed, fully interactive demo of a nonprofit case-funding platform — every workflow works, nothing
leaves the browser.

## Talking points

- Rescued a prototype that impersonated a real charity: shipped a same-day security hotfix, verified no
  real submissions were stored, then rebuilt it as an original fictional product.
- One set of pure domain functions powers both the browser sandbox and the authenticated Firestore API.
- Deterministic seeded dataset with integrity tests; emulator-backed integration tests prove admin-claim
  authorisation and server-side intake rules.
- Accessibility treated as a test target (axe WCAG 2.1 AA on 15 pages, keyboard flows) and five real
  layout/a11y bugs found and fixed through automated testing.

## Recommended screenshots

1. `docs/screenshots/home-desktop.png` — brand, hero and featured case (first impression)
2. `docs/screenshots/admin-applications-desktop.png` — the review queue (shows workflow depth)
3. `docs/screenshots/transparency-desktop.png` — KPI tiles and chart (data and visual polish)
4. `docs/screenshots/cases-juniper-desktop.png` — case page with progress and story
5. `docs/screenshots/apply-mobile.png` — responsive, accessible form on a phone
