import type { Post } from "@/types/site";

const NOT_ADVICE =
  "\n\n> This article is demonstration content, not veterinary advice. If you think your dog is in danger, call your nearest emergency clinic.";

/** Original journal content written for this demonstration. */
export const posts: Post[] = [
  {
    slug: "five-signs-that-cannot-wait",
    title: "Five signs that can't wait until morning",
    excerpt:
      "Some symptoms are worth a phone call to an emergency clinic straight away. Here are five of the most common.",
    category: "emergency-signs",
    author: "Lifeline editorial team",
    publishedAt: "2026-11-30",
    featured: true,
    readingMinutes: 4,
    body: `Most worrying moments with a dog turn out to be minor. A few do not, and in those cases the hours matter. These are five signs emergency clinicians commonly ask families not to wait on.

## 1. Retching without bringing anything up

Repeated, unproductive retching with a swelling belly can signal bloat, particularly in large, deep-chested breeds.

## 2. Difficulty breathing

Open-mouth breathing at rest, blue or grey gums, or visible effort with each breath should be treated as urgent.

## 3. Straining to urinate with little or no output

A blockage can become life-threatening within a day.

## 4. Collapse, seizures or sudden weakness

Any collapse deserves an immediate call, even if the dog seems to recover.

## 5. Known ingestion of something toxic

Sugar-free gum (xylitol), grapes, some medications and rodent bait can all cause serious harm. Bring the packaging with you.${NOT_ADVICE}`,
  },
  {
    slug: "juniper-first-week-home",
    title: "Juniper's first week home",
    excerpt:
      "A week after emergency surgery, Juniper is walking short loops of the garden and asking for longer ones.",
    category: "case-updates",
    author: "Case coordination",
    publishedAt: "2026-11-25",
    featured: false,
    readingMinutes: 2,
    body: `Juniper came home on restricted activity after her bloat surgery. Her family reports she is eating small meals four times a day and has rediscovered her favourite sunny patch by the back door.

[Follow Juniper's case](/cases/juniper) to see the funding progress and treatment timeline.

> Juniper is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "how-a-deposit-decides-a-night",
    title: "How a deposit decides a night",
    excerpt:
      "Emergency clinics usually ask for a deposit before treatment begins. Here's why, and where a lifeline fits in.",
    category: "clinic-notes",
    author: "Lifeline editorial team",
    publishedAt: "2026-11-12",
    featured: false,
    readingMinutes: 5,
    body: `Emergency hospitals carry high fixed costs: overnight staffing, imaging, surgical suites and blood products. Many ask for a deposit — often half or more of the low end of an estimate — before treatment begins.

For a family who can pay over time but not all at once, that up-front amount is the barrier. A lifeline fund that can commit money quickly, directly to the clinic, closes that gap.

## What the lifeline pays

Payments go directly to the treating clinic, never to individuals. Every disbursement is listed on the [transparency dashboard](/transparency).${NOT_ADVICE}`,
  },
  {
    slug: "heat-and-flat-faced-breeds",
    title: "Heat, humidity and the dogs who struggle most",
    excerpt:
      "Short-nosed breeds, older dogs and heavy coats all need extra care in summer. A practical checklist.",
    category: "emergency-signs",
    author: "Lifeline editorial team",
    publishedAt: "2026-07-18",
    featured: false,
    readingMinutes: 3,
    body: `Dogs cool themselves mainly by panting, which works poorly in humid air and for breeds with short airways.

- Walk early or late in the day.
- Watch for heavy panting that doesn't settle in shade.
- Never leave a dog in a parked car, even briefly.

If a dog becomes weak, wobbly or confused in the heat, cool them with tepid (not ice-cold) water and drive to a clinic.${NOT_ADVICE}`,
  },
  {
    slug: "building-a-sandboxed-demo",
    title: "Behind the build: a demonstration that can't collect anything",
    excerpt:
      "Why every form in the demonstration writes only to your own browser, and how the server enforces it.",
    category: "behind-the-build",
    author: "Project developer",
    publishedAt: "2026-12-10",
    featured: true,
    readingMinutes: 6,
    body: `This deployment is the demonstration build of The Wolf Project's case-funding platform. It has working forms, an admin panel and a family portal — and in demonstration mode none of them can store or send anything.

## Two layers of protection

1. **A server boundary.** A request proxy rejects every non-read request to the API with HTTP 403 unless the server is explicitly configured for a connected database. The public deployment never is.
2. **A browser sandbox.** Interactive features write to a versioned store in your browser's local storage, seeded from the same deterministic dataset the server renders. Resetting the demo simply clears that store.

## Why not just a mock API?

A mock API still receives whatever a visitor types. Keeping the sandbox in the browser means the server never sees it at all. In production mode, the same validation and business rules run on the server against Firestore instead.

[Open the demo admin](/admin) to see the review queue.`,
  },
  {
    slug: "deterministic-demo-data",
    title: "Behind the build: deterministic demo data",
    excerpt:
      "Every donation in the dashboard is generated from a seeded random number generator, so the numbers are identical on every machine.",
    category: "behind-the-build",
    author: "Project developer",
    publishedAt: "2026-12-08",
    featured: false,
    readingMinutes: 4,
    body: `The demonstration dataset contains ten sample cases, five sample clinics, eight synthetic applications and several hundred simulated donations. None of it describes real animals, people or money.

Donations are produced by a small seeded generator (mulberry32). Each case's raised amount is the exact sum of its generated donations, which an automated test verifies, along with referential integrity between cases, clinics and disbursements.

The same dataset can be written to a local Firestore emulator with \`npm run seed:emulator\`.`,
  },
  {
    slug: "why-we-publish-memorial-cases",
    title: "Why we publish memorial cases",
    excerpt:
      "Honest reporting includes the cases that don't end the way everyone hoped.",
    category: "case-updates",
    author: "Case coordination",
    publishedAt: "2026-08-14",
    featured: false,
    readingMinutes: 3,
    body: `When a dog dies despite treatment, the case stays on the site as a memorial. Supporters see where their money went, and any unspent donations are moved to the general fund and reported.

[Read Moss's memorial](/cases/moss).

> Moss is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "what-partner-clinics-see",
    title: "What partner clinics see",
    excerpt:
      "A short tour of the clinic-side workflow: referral, verification, payment confirmation.",
    category: "clinic-notes",
    author: "Clinic partnerships",
    publishedAt: "2026-05-22",
    featured: false,
    readingMinutes: 3,
    body: `Partner clinics refer families with a treatment estimate. The case coordinator verifies the estimate with the clinic, the family completes an application, and once approved the clinic receives a payment commitment — usually within the same shift.

Partner clinics shown in the demonstration are samples, not real partners.`,
  },
];
