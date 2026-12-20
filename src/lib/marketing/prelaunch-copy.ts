/**
 * Pre-launch marketing copy deck (sections A–C on /, plus persona pages).
 * Single source so UI, SEO, and agents stay aligned.
 */

/** Locked monetization copy (20 Dec 2026). Plain USDC; buyer-side fee on top. */
export const monetizationCopy = {
  asset: "Plain USDC only on Solana. No points, no token rebates.",
  listFeePercent: "20",
  foundingFeePercent: "10",
  foundingLabel: "Founding-10: first 10 Solana teams get 10% buyer-side fee vs 20% list.",
  perTesterExample: "$25 to the tester + $5 platform fee = $30 per approved session.",
  packs: [
    { label: "5 testers", price: "$199" },
    { label: "10 testers", price: "$349" },
  ],
  testerKeeps100: "Testers keep 100% of the payout shown on the study card.",
  refundPolicy:
    "Rejected or unfilled slots: unused USDC returns to the brand, including any unspent platform fee allocation. Zero fee on refund.",
  depositNote:
    "Study vault deposits cover tester payouts plus the buyer-side platform fee reserve. No fee on deposit beyond that budget math.",
} as const;

export const prelaunchHome = {
  /** Section A — hero */
  sectionA: {
    eyebrow: "Launching soon",
    headline: "USDC user testing with money held until you approve.",
    subhead:
      "Brands fund one vault per study on Solana. Testers record screen and mic in desktop Chrome. Join the waitlist for early access when we go live.",
    clusterNote:
      "Today’s demos use Solana devnet and test USDC, not mainnet dollars. Countdown is for the public launch.",
  },
  /** Section B — waitlist card */
  sectionB: {
    kicker: "Waitlist",
    step1Eyebrow: "STEP 1 OF 2",
    step1Question: "How do you want to join?",
    step2Tester: "Step 2 of 2 · Tester",
    step2Brand: "Step 2 of 2 · Brand",
    backLabel: "Back",
    tabs: {
      tester: {
        label: "Get paid to test",
        hint: "Remote screen and mic sessions. Paid after brand review.",
      },
      brand: {
        label: "Run user testing",
        hint: "Lock USDC per study in its own vault. Pay only when you approve.",
      },
    },
    fields: {
      tester: {
        email: "Email",
        name: "Name (optional)",
        emailPlaceholder: "you@email.com",
      },
      brand: {
        email: "Work email",
        businessName: "Business name",
        whatToTest: "What do you want to test?",
        emailPlaceholder: "you@company.com",
      },
    },
    submitTester: "Join waitlist",
    submitBrand: "Join waitlist",
    submitLabel: "Join waitlist",
    footnote: "No wallet required yet. We only use your email for launch updates.",
    successTitle: "You are on the list.",
    successBodyTester:
      "We will email you when tester studies open. Payouts will use mainnet USDC once we launch live.",
    successBodyBrand:
      "We will email you when brand vault funding opens. Until then, demos stay on devnet test USDC.",
    testerReferral: {
      step3Eyebrow: "Step 3 of 3 · Tester",
      successTitle: "You're on the tester waitlist.",
      successLead:
        "We will email you when studies open. Move up by inviting other testers (real signups only).",
      linkLabel: "Your referral link",
      copyLabel: "Copy link",
      shareLabel: "Share on X",
      shareTweet:
        "Joined the Trust Fund tester waitlist — paid USDC usability studies on Solana after brand approval. Early access link:",
      pendingLabel: "Pending referrals",
      verifiedLabel: "Verified referrals",
      ladderHeading: "Referral perks at launch",
      ladderNote:
        "Counts below use pending signups today. Perks unlock from verified referrals after launch.",
      tiers: [
        {
          threshold: 3,
          title: "3 verified",
          body: "Early access wave: invite batch before the public feed opens.",
        },
        {
          threshold: 5,
          title: "5 verified",
          body: "Priority matching to higher-payout studies in your first week.",
        },
        {
          threshold: 10,
          title: "10 verified",
          body: "Founding tester badge and first pick on new study drops for 30 days.",
        },
      ],
      topTenNote:
        "Top 10 recruiters by verified referrals at launch also get a $25 bonus on their first approved study.",
      antiSybil:
        "Pending counts everyone who signed up with your link. Verified means they connected a wallet and passed the sample test at launch. We remove duplicate or junk accounts before perks pay out.",
    },
  },
  /** Section C — below-fold contrasts */
  sectionC: {
    kicker: "Why it is different",
    heading: "Three contrasts worth checking",
    subhead: "No fake logos, no pooled treasury story. These are product rules, not adjectives.",
    contrasts: [
      {
        title: "Approve before payout",
        body: "USDC stays in the study vault until a brand approves the recording. Rejected sessions do not trigger a payout.",
        aside: "Versus panels that pay out before you review.",
      },
      {
        title: "One vault per study",
        body: "Each study budget sits in its own program-controlled token account. Other brands cannot spend your deposit.",
        aside: "Versus omnibus wallets and spreadsheet IOUs.",
      },
      {
        title: "Receipts you can open",
        body: "Funded vaults and approved payouts link to a Solana explorer. We do not ask you to trust a black-box ledger.",
        aside: "Versus “trust us” emails after the fact.",
      },
    ],
  },
  studyPreview: {
    kicker: "Sample study preview",
    studyTitle: "Wallet onboarding flow",
    quote:
      "I expected Connect here. The button was buried under the wallet menu, not on the home screen.",
    timestamp: "00:42",
    escrowPill: "USDC in escrow",
    payoutHint: "$25 USDC to tester · sample only",
    disclaimer: "Illustrative clip and numbers. Not a live study or testimonial.",
  },
  steps: {
    kicker: "Under the hood",
    heading: "Three steps when we launch",
    subhead:
      "Same flow you will see on the live marketplace. Funds stay traceable on-chain per study.",
    items: [
      {
        index: "01",
        title: "Fund into a lane",
        body: "Brands lock USDC per study in program-controlled vaults. No shared hot wallet.",
      },
      {
        index: "02",
        title: "Record on desktop",
        body: "Testers share screen and mic, walk through prototypes, and upload when done.",
      },
      {
        index: "03",
        title: "Approve to pay",
        body: "Review recordings in-app. Testers receive the listed USDC; the platform fee is buyer-side on top, still in that vault.",
      },
    ],
  },
} as const;

export const brandPageCopy = {
  kicker: "Brands",
  headline: "Fund vaults, not a black box treasury.",
  subhead:
    "Post remote usability tasks, lock USDC per study on Solana, and pay testers only after you review their screen and microphone recordings.",
  waitlistSubhead:
    "Pre-launch: join the waitlist on the home page. Demos today run on Solana devnet with test USDC until we flip mainnet live.",
  vault: {
    kicker: "Vault model",
    heading: "One study, one vault lane",
    body: "When you fund a study, USDC moves from your wallet into a program-controlled account tied to that study ID. Other brands cannot touch it. You can trace deposits and payouts on a Solana explorer.",
  },
  pricing: {
    kicker: "Pricing",
    heading: "Transparent fees like a payout line item",
    body: `Example: ${monetizationCopy.perTesterExample} List buyer-side fee is ${monetizationCopy.listFeePercent}%. ${monetizationCopy.testerKeeps100}`,
  },
  faqHeading: "Common brand questions",
} as const;

export const testerPageCopy = {
  kicker: "Testers",
  headline: "Earn USDC for thoughtful usability sessions.",
  subhead:
    "Browse open studies, record screen and microphone walkthroughs on your schedule, and receive USDC when brands approve. No email signup: your wallet is your account.",
  waitlistSubhead:
    "Pre-launch: join the waitlist for first access. Until launch, wallet sign-in and the public feed are devnet demos with test USDC, not mainnet earnings.",
  earnings: {
    kicker: "Earnings",
    heading: "USDC payouts you can verify",
    bodyLive:
      "Compensation is shown up front on each study card. Approved payouts settle on Solana in USDC to the wallet you connect. You can follow vault balances and payout transactions on an explorer.",
    bodyWaitlist:
      "Compensation will be listed on each study before you accept. After launch, approved payouts settle on Solana in USDC to your wallet. Devnet demos use test USDC only.",
    feedCta: "Open the tester feed after you connect and sign in.",
  },
  recordingHeading: "What you need before you hit record",
  privacy: {
    heading: "Your data stays scoped to the study",
    body: "Recordings are tied to a single submission. Brands review them for research quality, not for resale. You control when capture starts by accepting a study and granting browser permissions.",
  },
  faqHeading: "Common tester questions",
} as const;

export const howItWorksCopy = {
  title: "How Trust Fund handles your money",
  intro:
    "Trust Fund connects brands and remote testers for unmoderated screen-and-mic sessions, with study budgets held in USDC on Solana, not in an opaque company wallet. You sign with your own wallet; on-chain rules decide when funds move.",
  waitlistNote:
    "While the site is in pre-launch waitlist mode, the marketplace and wallet flows may be limited to devnet demos with test USDC. Mainnet USDC payouts begin when we announce live launch.",
} as const;

export const pressPageCopy = {
  kicker: "Press",
  headline: "Name, colors, and copy you can reprint.",
  subhead: "Light theme, USDC blue, no fake logos. If a lockup is not on this page, do not invent one.",
  boilerplate:
    "Trust Fund is a Solana marketplace for unmoderated remote usability tests paid in plain USDC. Brands lock study budgets in isolated vaults. Testers keep 100% of the listed payout; a buyer-side platform fee (20% list) is charged on top when a brand approves. There is no email-first signup: a wallet session is the account.",
  boilerplateWaitlistSuffix:
    " The product is in a pre-launch waitlist phase; public demos may use Solana devnet and test USDC until mainnet go-live.",
} as const;