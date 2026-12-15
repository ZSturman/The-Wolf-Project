/**
 * The Wolf Project's organisational content (mission, Wolf's story, principles).
 * Owned by The Wolf Project and excluded from the software licence — see
 * public/ASSETS-NOTICE.md. Unlike data/demo, this is real content shown in
 * every mode.
 */

export const mission = {
  headline: "When treatment exists but access to care doesn't",
  intro:
    "The Wolf Project helps families access emergency veterinary care so dogs can stay in the homes where they belong.",
  statement: "Our mission centers on one powerful idea: your dog can stay.",
  paragraphs: [
    "The Wolf Project, an access to care lifeline, is an initiative under the non-profit organization SGT Canines to provide financial assistance when families cannot afford the upfront deposits required to move forward with lifesaving treatment at an emergency vet.",
    "By helping families access emergency veterinary care when financial barriers appear, we work to keep dogs where they belong — at home with the people who love them.",
  ],
};

export const status = {
  phase: "In its early stages",
  launchGoalUsd: 40000,
  summary:
    "We are actively building the funding, structure, and partnerships needed to support emergency cases responsibly and sustainably.",
  operational: "At this time, the Access to Care Lifeline is not yet fully operational.",
};

/**
 * Settings used by a connected deployment until an administrator saves its own.
 * Intake starts closed. Allocation percentages are placeholders for the board to confirm.
 */
export const operationalDefaults = {
  acceptingApplications: false,
  closedMessage:
    "The Access to Care Lifeline is not yet accepting applications. We are building the funding, structure, and partnerships needed to support emergency cases responsibly and sustainably.",
  fundGoalUsd: 40000,
  phaseLabel: "In its early stages",
  fundAllocation: [
    { category: "Emergency veterinary care", description: "Diagnostics, procedures, surgery, hospitalization, medications and follow-up care for approved cases.", percentage: 85 },
    { category: "Operations & partnerships", description: "Veterinary network development, case management and operational infrastructure.", percentage: 10 },
    { category: "Education & outreach", description: "Community resources, prevention education and awareness.", percentage: 5 },
  ],
};

export const wolfStats = [
  { value: "$13,000", label: "Upfront estimate", note: "The estimate for Wolf's emergency exploratory surgery was due upfront." },
  { value: "0–10%", label: "Chance to survive", note: "Wolf was given a 0–10% chance to survive." },
  { value: "Access", label: "What stood in the way", note: "The problem was not medicine alone. The barrier was the cost of trying." },
];

export const wolfStory = [
  {
    title: "Why we exist",
    lead: "There were moments where, without CareCredit approval, Wolf's treatment would have stopped.",
    paragraphs: [
      "After days of diagnostics, imaging, and bloodwork, Wolf required emergency exploratory surgery. The estimate came in at $13,000 due upfront.",
      "Wolf wasn't a dying dog — he was a dog with a severe condition. The only thing standing between him and survival was the cost of trying.",
    ],
  },
  {
    title: "The problem no one talks about",
    lead: "As we fought for Wolf, we realized this wasn't just our story.",
    paragraphs: [
      "Emergency veterinary deposits can reach thousands of dollars before treatment even begins. For many families, those costs arrive suddenly and without warning.",
      "Dogs arrive with conditions that can be treated. Veterinarians have the tools to save them. Families are willing to do anything. But before care begins, access is denied.",
    ],
  },
  {
    title: "What makes us different",
    lead: "Most organizations step in after surrender. We exist before that moment.",
    paragraphs: [
      "We focus on the moment where diagnosis becomes a decision — because treatment only matters if access exists.",
      "If a life can be saved, access should exist. That belief is what led to something bigger than one story.",
    ],
  },
];

export const pillars = [
  { title: "Emergency access to care", body: "Financial support for dogs requiring urgent veterinary treatment." },
  {
    title: "Preventing financial euthanasia or surrender",
    body: "Helping families keep their dogs at home when emergency veterinary costs create crisis situations.",
  },
  {
    title: "Community impact",
    body: "Building partnerships with veterinarians, rescues, financial support organizations, and supporters to expand access to lifesaving care.",
  },
];

export const emergencyCosts = [
  { title: "Emergency surgery", range: "$4,000–$10,000+", note: "Treatment often requires at least 75% upfront payment before care can begin." },
  { title: "Bloat (GDV)", range: "$6,000–$12,000", note: "A life-threatening emergency where time is limited and access matters immediately." },
  { title: "Toxic ingestion", range: "$1,500–$6,000", note: "Urgent treatment can change everything, but only if care can begin in time." },
  { title: "Urinary blockage", range: "$2,500–$7,000", note: "Financial barriers can delay care even when the condition is treatable." },
];

export const principles = [
  "We act when time matters most.",
  "We focus on treatable, time-sensitive cases.",
  "We stand with families facing impossible decisions.",
  "We build a system that is ready — not reactive.",
  "Every case is evaluated based on medical viability, urgency, ethical responsibility, and available resources.",
  "We support access to care — we do not replace veterinary judgment.",
];

export const faq = [
  { question: "Can families apply for assistance today?", answer: "At this time, the Access to Care Lifeline is not yet fully operational." },
  {
    question: "Where do donations go?",
    answer:
      "All funds are directed toward emergency veterinary care, including diagnostics, procedures and surgery, hospitalization, medications and follow-up care.",
  },
  { question: "How are cases evaluated?", answer: "Every case is evaluated based on medical viability, urgency, ethical responsibility, and available resources." },
  { question: "Who provides care?", answer: "All care supported by the fund is provided by licensed veterinary professionals." },
  {
    question: "What does access to care mean?",
    answer: "It means treatment exists, but the cost of care stands between a dog and the treatment that could save them.",
  },
];
