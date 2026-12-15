import type { DogCase } from "@/types/site";

/**
 * Sample cases for the demonstration deployment. Names, families, clinics and
 * medical histories are invented and do not describe real animals or people.
 */
export const cases: DogCase[] = [
  {
    slug: "juniper",
    name: "Juniper",
    breed: "Border collie mix",
    age: "6 years",
    condition: "Gastric dilatation-volvulus (bloat)",
    summary:
      "Juniper's stomach twisted after an evening run. Surgery went ahead overnight on a partial deposit; the lifeline is covering the balance so recovery can continue.",
    clinicId: "northgate-er",
    region: "Alder Falls",
    goalUsd: 6800,
    raisedUsd: 4120,
    status: "active",
    featured: true,
    urgencyLabel: "Balance due at discharge",
    art: { coat: "#2b2622", accent: "#f4efe6", backdrop: "#d9e4d2", ears: "pointed" },
    createdAt: "2026-11-18",
    applicationId: "app-1005",
    updates: [
      { date: "2026-11-18", title: "Emergency surgery", body: "Gastropexy completed at Northgate Animal Emergency. Juniper is stable in the ICU." },
      { date: "2026-11-20", title: "Eating again", body: "Small, frequent meals are going well. The care team expects discharge within two days." },
      { date: "2026-11-24", title: "Home to rest", body: "Juniper is home on restricted activity. Stitches come out in ten days." },
    ],
    story: `Juniper is a six-year-old border collie mix who lives for her evening run along the river path. One night in November she came home restless, tried to vomit without bringing anything up, and her belly began to swell.

Her family recognised the signs of **bloat** and drove straight to Northgate Animal Emergency. X-rays confirmed a gastric dilatation-volvulus — the stomach had twisted on itself. Without surgery, it is fatal within hours.

The estimate was $6,800. The family could cover a deposit, but not the full amount up front. The clinic referred them to the lifeline, an application was reviewed within the hour, and surgery started that night.

## What your support covers

- Emergency surgery and gastropexy (to prevent the stomach twisting again)
- Two nights of ICU monitoring
- Pain management and discharge medication

> This is a sample case. Every figure on this page is demonstration data, used to show how the platform presents an active fundraising case.`,
  },
  {
    slug: "clover",
    name: "Clover",
    breed: "Beagle",
    age: "5 years",
    condition: "Intestinal foreign body",
    summary:
      "Clover swallowed part of a chew toy. Imaging shows an obstruction, and surgery is scheduled once the deposit is in place.",
    clinicId: "prairie-light",
    region: "Millbrook",
    goalUsd: 4300,
    raisedUsd: 860,
    status: "active",
    featured: true,
    urgencyLabel: "Deposit needed this week",
    art: { coat: "#a8652f", accent: "#fbf6ee", backdrop: "#efe1c6", ears: "floppy" },
    createdAt: "2026-11-29",
    applicationId: "app-1006",
    updates: [
      { date: "2026-11-29", title: "Obstruction confirmed", body: "Ultrasound shows a foreign body in the small intestine. Clover is on fluids and comfortable." },
    ],
    story: `Clover is a five-year-old beagle with a reputation for eating things she shouldn't. This time it was a piece of a rubber chew toy, and after a day of vomiting her family took her to Prairie Light 24-Hour Pet ER.

Ultrasound confirmed an obstruction in the small intestine. The care plan is an enterotomy to remove the object, followed by two nights of hospitalisation.

## Where things stand

The family has paid for diagnostics. The lifeline is raising the surgical deposit so the procedure can be scheduled.

> Clover is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "otis",
    name: "Otis",
    breed: "Basset hound",
    age: "9 years",
    condition: "Intervertebral disc disease",
    summary:
      "Otis lost the use of his back legs after a disc ruptured. Decompression surgery offers a good chance of walking again.",
    clinicId: "riverbend-specialists",
    region: "Cedar Hollow",
    goalUsd: 7400,
    raisedUsd: 2310,
    status: "active",
    featured: false,
    urgencyLabel: "Surgery window: 48 hours",
    art: { coat: "#7a4a2a", accent: "#f3ead9", backdrop: "#dfe6ec", ears: "floppy" },
    createdAt: "2026-11-09",
    updates: [
      { date: "2026-11-09", title: "MRI completed", body: "A ruptured disc is compressing the spinal cord. The neurologist recommends surgery." },
      { date: "2026-11-11", title: "Surgery successful", body: "Hemilaminectomy completed. Otis has deep pain sensation in both back legs — a good sign." },
    ],
    story: `Otis is a nine-year-old basset hound who, according to his family, has never once hurried. When he suddenly couldn't stand on his back legs, they knew something was badly wrong.

An MRI at Riverbend Veterinary Specialists showed a ruptured disc. With surgery inside a short window, most dogs like Otis walk again.

> Otis is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "marigold",
    name: "Marigold",
    breed: "Pit bull terrier mix",
    age: "3 years",
    condition: "Xylitol toxicity",
    summary:
      "Marigold ate sugar-free gum from a visitor's bag. Fast treatment and two days of liver monitoring are fully funded.",
    clinicId: "northgate-er",
    region: "Alder Falls",
    goalUsd: 2900,
    raisedUsd: 2900,
    status: "in-treatment",
    featured: false,
    art: { coat: "#c9a27e", accent: "#fffaf3", backdrop: "#f0d9d0", ears: "rose" },
    createdAt: "2026-10-27",
    updates: [
      { date: "2026-10-27", title: "Admitted", body: "Blood sugar stabilised with IV dextrose. Liver values are being checked every 12 hours." },
      { date: "2026-10-30", title: "Fully funded", body: "Supporters covered the full estimate in three days." },
    ],
    story: `Marigold found a pack of sugar-free gum in a visitor's bag. Xylitol causes a dangerous drop in blood sugar in dogs and can damage the liver.

Her family called the clinic right away, and she was admitted within the hour.

> Marigold is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "pepper",
    name: "Pepper",
    breed: "Australian cattle dog",
    age: "4 years",
    condition: "Fractured femur",
    summary:
      "Pepper broke her thigh bone jumping from a truck bed. Orthopaedic repair is funded and scheduled.",
    clinicId: "kestrel-bay-referral",
    region: "Kestrel Bay",
    goalUsd: 5200,
    raisedUsd: 5200,
    status: "funded",
    featured: false,
    art: { coat: "#5d6e7e", accent: "#e8e2d6", backdrop: "#e6e0f0", ears: "pointed" },
    createdAt: "2026-10-12",
    updates: [
      { date: "2026-10-12", title: "Splinted and comfortable", body: "Pepper is on pain relief while the surgical team plans plate fixation." },
      { date: "2026-10-19", title: "Goal reached", body: "The full estimate is funded. Surgery is booked." },
    ],
    story: `Pepper is a working dog on a small farm. A jump from a truck bed went wrong, and X-rays showed a clean break of the femur.

> Pepper is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "biscuit",
    name: "Biscuit",
    breed: "Labrador retriever mix",
    age: "11 years",
    condition: "Splenic mass",
    summary:
      "An abdominal bleed led to emergency removal of Biscuit's spleen. The mass was benign and he is home.",
    clinicId: "riverbend-specialists",
    region: "Cedar Hollow",
    goalUsd: 6100,
    raisedUsd: 6100,
    status: "completed",
    featured: false,
    art: { coat: "#d9b26f", accent: "#fff8ea", backdrop: "#e3ecd8", ears: "floppy" },
    createdAt: "2026-07-03",
    updates: [
      { date: "2026-07-03", title: "Emergency splenectomy", body: "Surgery stopped the bleeding. A transfusion was needed." },
      { date: "2026-07-14", title: "Benign result", body: "Pathology confirmed the mass was not cancer." },
      { date: "2026-08-01", title: "Case closed", body: "Biscuit is back to slow walks and long naps." },
    ],
    story: `Biscuit collapsed in the garden on a hot afternoon. Ultrasound showed bleeding from a mass on his spleen.

> Biscuit is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "sable",
    name: "Sable",
    breed: "German shepherd",
    age: "7 years",
    condition: "Pyometra",
    summary:
      "A life-threatening uterine infection was treated with emergency surgery. Sable made a full recovery.",
    clinicId: "prairie-light",
    region: "Millbrook",
    goalUsd: 3800,
    raisedUsd: 3800,
    status: "completed",
    featured: false,
    art: { coat: "#3a2a1c", accent: "#b97a3e", backdrop: "#f2e4d3", ears: "pointed" },
    createdAt: "2026-04-21",
    updates: [
      { date: "2026-04-21", title: "Surgery", body: "Emergency spay completed. Sable is on IV antibiotics." },
      { date: "2026-05-05", title: "Recovered", body: "Sable is home and fully recovered." },
    ],
    story: `Sable stopped eating and began drinking far more than usual. Her family recognised that something was wrong and the clinic diagnosed pyometra.

> Sable is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "tuck",
    name: "Tuck",
    breed: "Chihuahua mix",
    age: "2 years",
    condition: "Parvovirus",
    summary:
      "Tuck spent five days in isolation care for parvovirus and went home healthy.",
    clinicId: "ashford-family",
    region: "Ashford",
    goalUsd: 3200,
    raisedUsd: 3200,
    status: "completed",
    featured: false,
    art: { coat: "#e3c9a4", accent: "#fffdf8", backdrop: "#dce9ea", ears: "pointed" },
    createdAt: "2026-02-08",
    updates: [
      { date: "2026-02-08", title: "Isolation ward", body: "Fluids and anti-nausea treatment started." },
      { date: "2026-02-13", title: "Discharged", body: "Tuck is eating and home with his family." },
    ],
    story: `Tuck was adopted before finishing his vaccine series and became very sick within days.

> Tuck is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "hazel",
    name: "Hazel",
    breed: "Greyhound",
    age: "8 years",
    condition: "Deep laceration",
    summary:
      "A fence injury needed sedation and surgical repair. Hazel healed without complications.",
    clinicId: "northgate-er",
    region: "Alder Falls",
    goalUsd: 1900,
    raisedUsd: 1900,
    status: "completed",
    featured: false,
    art: { coat: "#8d8a86", accent: "#f7f4ef", backdrop: "#eee4dc", ears: "rose" },
    createdAt: "2025-11-14",
    updates: [
      { date: "2025-11-14", title: "Repaired", body: "The wound was cleaned and closed under sedation." },
      { date: "2025-11-28", title: "Healed", body: "Sutures removed. Case closed." },
    ],
    story: `Hazel caught her side on a broken fence panel during a zoomie session.

> Hazel is a sample case created to demonstrate the platform.`,
  },
  {
    slug: "moss",
    name: "Moss",
    breed: "Bernese mountain dog mix",
    age: "10 years",
    condition: "Heatstroke",
    summary:
      "Moss received intensive care after heatstroke. Despite everyone's efforts, he passed away peacefully with his family.",
    clinicId: "prairie-light",
    region: "Millbrook",
    goalUsd: 4500,
    raisedUsd: 3100,
    status: "memorial",
    featured: false,
    art: { coat: "#1f1b18", accent: "#c4733a", backdrop: "#e1e3ea", ears: "floppy" },
    createdAt: "2026-08-06",
    updates: [
      { date: "2026-08-06", title: "Critical care", body: "Moss was cooled and stabilised, with plasma support overnight." },
      { date: "2026-08-08", title: "In memory", body: "Moss passed away with his family beside him. Remaining donations were returned to the general fund." },
    ],
    story: `Memorial cases are part of honest reporting: not every emergency ends the way we hope.

> Moss is a sample case created to demonstrate the platform.`,
  },
];
