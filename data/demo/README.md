# Demonstration dataset

Sample data for the **demonstration mode** of The Wolf Project platform. None of it describes real
animals, families, veterinary partners or finances, and the site labels it as sample data wherever it
appears. The Wolf Project's real organisational content lives separately in `data/organisation.ts`.

| File | Contents |
|---|---|
| `clinics.ts` | 5 sample partner clinics (not real partners) |
| `cases.ts` | 10 sample cases across every status, with Markdoc stories and timelines |
| `posts.ts` | 8 sample articles (general emergency-sign guidance, case updates, build notes) |
| `applications.ts` | 8 synthetic applications — `example.com` emails, `555-01xx` phones, `000xx` ZIPs |
| `generate.ts` | Seeded generator (`mulberry32`, seed `20261201`, reference date `2026-12-01`) for ~750 donations and clinic payments |
| `index.ts` | `buildDemoDataset()` and the sample settings |

Invariants enforced by `tests/unit/dataset.test.ts`: deterministic output, unique IDs, referential
integrity, each case's raised amount equals the sum of its donations, no money after the reference date,
synthetic contact details only, schema validity, every sample story labelled as a sample, and no sample
record that borrows Wolf's identity.

Supporter labels are generated (`Supporter 1042`). Dog images for sample cases are generated SVG
illustrations. Load the dataset into the Firestore emulator with `npm run seed:emulator`.
