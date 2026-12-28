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