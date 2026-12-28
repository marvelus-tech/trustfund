/** Team-facing outcome messaging (landing + /brand). Slice per surface to avoid repetition. */

export const teamOutcomeLead =
  "See where real Solana users get stuck during onboarding, swaps and deposits." as const;

export const teamAnalyticsPain =
  "Your analytics show where people drop off. Recorded sessions show why." as const;

export const teamSolanaPanelContrast =
  "Test with people who already use Solana wallets, without spending days recruiting them." as const;

export const teamPlannerTeaser =
  "Start with a ready-made test for your wallet onboarding or swap flow." as const;

export const teamWorkflowSteps = [
  {
    title: "Set your tasks",
    body: "Describe what Real Solana users should try: connect a wallet, swap, or deposit. Use a script template or write your own.",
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
  headlineMuted: "Paid only when you approve.",
  subhead:
    "nTrust is native to Solana: vetted users who already have wallets record real flows while you see where onboarding, swaps and deposits break.",
} as const;

export const prelaunchForTeams = {
  kicker: "For teams",
  heading: teamAnalyticsPain,
  body: `${teamSolanaPanelContrast} Set tasks, watch recordings, and approve the sessions that help your product.`,
  bullets: [
    "Pin moments where users hesitated or misunderstood",
    "Isolated USDC vault per study on Solana",
    teamPlannerTeaser,
  ],
  cta: "Join the brand waitlist",
  pricingLink: "Team pricing and workflow",
} as const;

export const prelaunchForTesters = {
  kicker: "For testers",
  heading: "Real Solana users, paid straight to their wallet.",
    body: "Record screen and voice in your desktop browser. Pin the moments that broke. Receive the listed USDC in your wallet once a team approves the session.",
  bullets: [
    "Desktop browser sessions, no extension",
    "Screen and microphone capture",
    "USDC paid to your wallet once approved",
  ],
  cta: "Join the tester waitlist",
} as const;

export const brandPageOutcomes = {
  headline: "Run studies with Real Solana users.",
  subhead: teamOutcomeLead,
  painHeading: "Drop-off in metrics, friction on video",
  painBody: teamAnalyticsPain,
  contrastHeading: "Skip generic panel recruiting",
  contrastBody: teamSolanaPanelContrast,
  nativeNote:
    "nTrust runs on Solana: testers connect the wallets they already use, so onboarding and swap flows are tested in realistic conditions.",
  workflowHeading: "How research runs on nTrust",
  workflowIntro:
    "Work in the order product teams actually think: tasks first, evidence second, payouts last.",
  plannerHeading: "Start from a template",
  plannerBody:
    "The study planner helps you scope tasks and sample size. Script templates cover wallet onboarding, swaps, and similar flows.",
} as const;