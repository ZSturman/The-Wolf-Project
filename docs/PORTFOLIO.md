# Portfolio notes

## Short description

**The Wolf Project** — a full-stack case-funding platform built for The Wolf Project, an Access to Care
Lifeline under the non-profit SGT Canines that helps families cover emergency veterinary deposits.
It provides public case pages, a validated application workflow, an admin review queue that turns
approvals into cases, a private family update portal and a public transparency dashboard. The public
deployment runs in demonstration mode with labelled sample data: every workflow is interactive, yet a
request proxy blocks all server writes and nothing leaves the visitor's browser. Production mode is
built and gated behind explicit configuration. Next.js 16, TypeScript, Zod, Tailwind CSS, Firebase;
200+ unit, integration, end-to-end and accessibility tests.

## Status by feature

- **Operational in the code, awaiting production configuration:** case pages, transparency dashboard,
  admin dashboard and editors, review and approval, family portal, role-based admin access.
- **Built but switched off:** live intake (`INTAKE_ENABLED`), external donation link (`NEXT_PUBLIC_DONATION_URL`).
- **Demonstrated only:** simulated giving, sample cases and figures.
- **Not yet built:** email notifications, photo uploads, receipts.

## Recommended screenshots

1. `docs/screenshots/home-desktop.png` — The Wolf Project identity and mission
2. `docs/screenshots/admin-applications-desktop.png` — the review queue
3. `docs/screenshots/transparency-desktop.png` — reporting dashboard
4. `docs/screenshots/cases-juniper-desktop.png` — a case page (sample case)
5. `docs/screenshots/apply-mobile.png` — accessible form on a phone
