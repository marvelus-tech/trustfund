/**
 * /testers landing: tester waitlist messaging (aligned with escrow flow in confirm-fund).
 */

/** Recording MVP is Chromium desktop only (`src/lib/browser.ts`). */
export const testersBrowserRequirement =
  "A Chromium-based desktop browser with screen sharing" as const;

export const testersLandingMeta = {
  title: "Get Paid to Test Solana Apps in USDC | nTrust",
  description:
    "Get paid to test apps on Solana. Join nTrust for paid user testing and web3 beta tester work: crypto testing jobs that pay USDC when brands approve your session.",
} as const;

export const testersLandingCopy = {
  hero: {
    eyebrow: "Tester waitlist",
    headline: "The one thing in crypto you don't have to gamble on.",
    subhead:
      "nTrust brings trust back. Get paid in USDC for real work: your time and honest feedback on Solana wallets, dApps, and DeFi. Rewards are escrowed before a study starts and paid on approval.",
    waitlistTitle: "Join the tester waitlist",
  },
  trust: {
    eyebrow: "Why trust nTrust",
    heading: "Clear rules before you record",
    intro:
      "Paid user testing should not feel like another hype coin. Each study shows the reward up front and keeps funds in an on-chain vault until a brand approves.",
    items: [
      {
        title: "Escrowed before go-live",
        body: "Brands fund a per-study USDC vault on Solana. The app verifies that deposit, then opens the study for testers. Your payout stays in that vault until approval.",
      },
      {
        title: "Keep 100% of the listed reward",
        body: "The USDC amount on the study card is what you earn when approved. No token to buy and no deposit to participate.",
      },
      {
        title: "Paid in USDC on approval",
        body: "After a brand reviews your screen and voice recording, approved sessions settle USDC to the wallet you connect. No payout before they approve.",
      },
      {
        title: "No stake required",
        body: `You are not buying access or locking collateral. You bring a Solana wallet, ${testersBrowserRequirement.toLowerCase()}, and thoughtful feedback.`,
      },
    ],
  },
  steps: {
    eyebrow: "How it works",
    heading: "Three steps from waitlist to payout",
    items: [
      {
        title: "Join the waitlist",
        body: "Leave your email for launch access. When studies go live, connect your Solana wallet and browse open crypto testing jobs in the feed.",
      },
      {
        title: "Record screen and voice",
        body: "Accept a short, task-based study on desktop. Share your screen and microphone while you walk through real wallet and dApp flows.",
      },
      {
        title: "Get paid when approved",
        body: "Brands review recordings and approve sessions that meet the brief. Approved work pays the listed USDC reward from the study vault.",
      },
    ],
  },
  whatYouTest: {
    eyebrow: "What you will test",
    heading: "Short Solana usability sessions",
    body: "Studies focus on where people get stuck, not on farming points. Most run with 5 to 10 testers per study.",
    categories: [
      {
        title: "Wallets",
        body: "Onboarding, send, swap, and connect flows across popular Solana wallets.",
      },
      {
        title: "dApps",
        body: "Navigation, signing, and task completion on live web apps.",
      },
      {
        title: "DeFi products",
        body: "Swaps, lending, perps, and other on-chain flows with clear task scripts.",
      },
    ],
  },
  who: {
    eyebrow: "Who we want",
    heading: "Real Solana users",
    body: "We need people who already use Solana wallets and can think aloud on desktop. You do not need to be a developer, but you should be honest when something confuses you.",
    traits: [
      "You use Solana wallets today, not just once for an airdrop",
      `${testersBrowserRequirement} and a working microphone`,
      "Comfort speaking while you click through real products",
    ],
  },
  faqHeading: "Tester FAQ",
  finalCta: {
    heading: "Ready to earn USDC for honest feedback?",
    body: "Join the waitlist for early access when nTrust opens paid user testing on Solana.",
  },
} as const;

export const testersLandingFaq = [
  {
    question: "Is this legit?",
    answer:
      "nTrust is a Solana marketplace for remote usability studies paid in USDC. Study budgets fund an on-chain vault before the study opens. You can see listed rewards up front and follow payouts on a Solana explorer after approval.",
  },
  {
    question: "Do I need to buy anything?",
    answer:
      "No. There is no token to purchase, no membership deposit, and no pay-to-unlock listing. You connect a wallet at launch, accept studies you choose, and keep 100% of the listed reward when approved.",
  },
  {
    question: "How do I get paid?",
    answer:
      "Each study lists its USDC reward before you accept. You record a desktop screen and voice session, the brand reviews it, and approved work pays USDC to your connected wallet from that study vault.",
  },
  {
    question: "How often are studies available?",
    answer:
      "It depends on how many teams launch studies. nTrust is not a salary or a guaranteed schedule. Waitlist members get early access when we go live; open slots appear in the tester feed as brands fund new studies.",
  },
  {
    question: "What do I need to record?",
    answer:
      `${testersBrowserRequirement}, a microphone, and a Solana wallet. Sessions are task-based and usually short.`,
  },
] as const;