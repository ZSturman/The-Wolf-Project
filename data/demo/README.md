# Demonstration dataset

Everything here is **fictional and synthetic**. It exists to demonstrate the platform.

| File | Contents |
|---|---|
| `clinics.ts` | 5 invented partner clinics in the invented "Bramble Valley" region |
| `cases.ts` | 10 invented dogs across every case status, with Markdoc stories and timelines |
| `posts.ts` | 8 original journal posts (general emergency-sign guidance, case updates, build notes) |
| `applications.ts` | 8 synthetic intake applications — `example.com` emails, `555-01xx` phones, `000xx` ZIPs |
| `generate.ts` | Seeded generator (`mulberry32`, seed `20261201`, reference date `2026-12-01`) for ~750 donations and clinic disbursements |
| `index.ts` | `buildDemoDataset()` — assembles the dataset and default settings |

Invariants enforced by `tests/unit/dataset.test.ts`: deterministic output, unique IDs, referential
integrity, each case's `raisedUsd` equals the sum of its donations, no money dated after the reference
date, synthetic contact details only, schema validity, and no mention of any real organisation.

Supporter labels are generated (`Supporter 1042`). No real names, emails, photographs or payment
details exist anywhere in the dataset. Dog portraits are original SVG illustrations generated from the
`art` parameters on each case.

To load this dataset into the Firestore emulator: `npm run seed:emulator`.
