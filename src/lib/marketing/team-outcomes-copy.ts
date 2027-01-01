/** Team-facing outcome messaging (landing + /brand). Slice per surface to avoid repetition. */

export const teamOutcomeLead = "See where Solana users get stuck on your product." as const;

export const teamAnalyticsPain =
  "Your analytics show where people drop off. Recorded sessions show why." as const;

export const teamSolanaPanelContrast =
  "Test with people who already use Solana wallets, without spending days recruiting them." as const;

export const teamPlannerTeaser =
  "Use the study planner or optional script templates when you want a starting point." as const;

export const teamWorkflowSteps = [
  {
    title: "Set your tasks",
    body: "Describe what testers should try on your product. Use a template or write your own.",
  },
  {
    title: "Watch recorded sessions",
    body: "Testers record screen and voice on desktop. You review pinned moments where friction showed up.",
  },
  {
    title: "Review where users got stuck",
    body: "Approve only the sessions that answered your questions. Unused or rejected slots stay in the study vault.",
  },
] as const;

/** Photo workflow cards on /brand (facts must match product; no invented outcomes). */
export const teamWorkflowPhotoCards = [
  {
    eyebrow: "Plan",
    title: "Set your tasks",
    body: "Describe what testers should try. Use a template or write your own.",
    image: "/marketing/brand/stage-set-tasks.jpg",
    imageAlt: "Researcher planning study tasks at a desk with a laptop and notes",
    facts: [
      { value: "Templates", label: "or write your own" },
      { value: "5 to 10", label: "testers per study" },
    ],
    icon: "clipboard" as const,
  },
  {
    eyebrow: "Record",
    title: "Watch recorded sessions",
    body: "Screen and voice on desktop. Review pinned moments where friction showed up.",
    image: "/marketing/brand/stage-watch-sessions.jpg",
    imageObjectPosition: "38% center",
    imageAlt: "Tester recording a desktop session with microphone and screen capture",
    facts: [
      { value: "Screen + voice", label: "on desktop" },
      { value: "Pinned", label: "friction moments" },
    ],
    icon: "video" as const,
  },
  {
    eyebrow: "Review",
    title: "Review where users got stuck",
    body: "Approve sessions that answered your questions. Unused slots stay in the study vault.",
    image: "/marketing/brand/stage-review-stuck.jpg",
    imageObjectPosition: "50% 22%",
    imageAlt: "Team lead reviewing a usability recording on a large display",
    facts: [
      { value: "100%", label: "of listed reward to testers" },
      { value: "USDC", label: "paid only on approval" },
    ],
    icon: "check" as const,
  },
] as const;

export const teamPaymentProtection =
  "Each study budget sits in its own USDC vault on Solana. You pay only for sessions you approve." as const;

export const prelaunchHero = {
  headline: teamOutcomeLead,
} as const;

export const prelaunchForTeams = {
  kicker: "For teams",
  heading: teamAnalyticsPain,
  body: teamSolanaPanelContrast,
  bullets: [
    "Set tasks, watch recordings, approve what helps",
    teamPaymentProtection,
    teamPlannerTeaser,
  ],
  cta: "Join the brand waitlist",
  pricingLink: "Team pricing and workflow",
} as const;

export const prelaunchForTesters = {
  kicker: "For testers",
  heading: "Real Solana users, paid to your wallet.",
  body: "Record screen and voice on desktop. Pin what broke. Receive listed USDC once a team approves.",
  bullets: [
    "Desktop browser sessions, no extension",
    "Screen and microphone capture",
    "USDC paid after approval",
  ],
  cta: "Join the tester waitlist",
} as const;

export const brandPageOutcomes = {
  headline: "Run studies with Solana users.",
  subhead: teamSolanaPanelContrast,
  painHeading: "Metrics and recordings",
  painBody: teamAnalyticsPain,
  workflowHeading: "How research runs",
  workflowIntro: "Tasks, evidence, then payouts.",
  plannerHeading: "Planner and templates",
  plannerBody: teamPlannerTeaser,
} as const;