/**
 * Pre-launch marketing copy deck (sections on /, plus persona pages).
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
  sectionA: {
    headline: "Real Solana users.",
    headlineMuted: "Paid only when approved.",
    subhead:
      "Vetted Solana users test products in their browser and get paid in USDC once approved.",
    countdownLabel: "LAUNCHING SOON",
  },
  sectionB: {
    title: "Join our waitlist",
    tabs: {
      tester: {
        label: "Get paid to test",
        hint: "Keep 100% of listed USDC",
      },
      brand: {
        label: "Run user testing",
        hint: "Escrowed per study, approve to pay",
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
    submitTester: "Join the tester waitlist",
    submitBrand: "Join the brand waitlist",
    backLabel: "BACK",
    footnote: "Email only for launch updates.",
    trustMicro: "Early access at launch · Unsubscribe anytime",
  },
  waitlistConfirmed: {
    eyebrow: "WAITLIST · CONFIRMED",
    tester: {
      title: "Move up the queue",
      lead: "You're on the tester waitlist. Share your link. Verified referrals move you up for early access.",
      linkLabel: "Your referral link",
      copyLabel: "Copy link",
      copiedLabel: "Copied",
      shareLabel: "Share on X",
      shareTweet:
        "Joined the nTrust tester waitlist for paid USDC usability studies on Solana after brand approval. Early access link:",
      pendingLabel: "Pending referrals",
      verifiedLabel: "Verified referrals",
      currentTierLabel: "Current tier",
      ladderHeading: "Priority ladder",
      tiers: [
        { threshold: "1–2", perk: "Priority queue", status: "done" as const },
        { threshold: "3", perk: "Early access", status: "current" as const },
        { threshold: "5", perk: "Founding tester badge", status: "next" as const },
        { threshold: "Top 10", perk: "Founding cohort perks", status: "locked" as const },
      ],
      antiSybil:
        "Self-referrals and duplicate accounts do not count. Referrals are verified before they move you up.",
      emptyTitle: "You're on the tester waitlist.",
      emptyBody: "Open this page from the link in your confirmation, or join the waitlist below.",
      emptyCta: "Join the waitlist",
    },
    brand: {
      title: "You're on the brand waitlist.",
      lead: "We will email you when vault funding opens for live studies.",
      foundingNote:
        "Founding launch pricing for the first 10 Solana teams on the waitlist. Full USDC flow is on the money map when you want the details.",
      homeLink: "Back to home",
      moneyMapLink: "Read the money map",
    },
    backHome: "← Back to home",
  },
  studyPreview: {
    kicker: "Sample study preview",
    studyTitle: "Wallet onboarding flow",
    quote:
      "I expected Connect here. The button was buried under the wallet menu, not on the home screen.",
    timestamp: "00:42",
    escrowPill: "HELD IN ESCROW",
    payoutHint: "$25 USDC to tester",
  },
  sectionC: {
    kicker: "Why it is different",
    heading: "Three contrasts worth checking",
    subhead: "No fake logos, no pooled treasury story. These are product rules, not adjectives.",
    contrasts: [
      {
        title: "Approve before payout",
        body: "USDC stays in the study vault until a brand approves the recording.",
        aside: "Versus panels that pay out before you review.",
      },
      {
        title: "One vault per study",
        body: "Each study budget sits in its own program-controlled token account.",
        aside: "Versus omnibus wallets and spreadsheet IOUs.",
      },
      {
        title: "Receipts you can open",
        body: "Funded vaults and approved payouts link to a Solana explorer.",
        aside: "Versus trust us emails after the fact.",
      },
    ],
  },
  editorial: {
    eyebrow: "BUILT FOR BOTH SIDES OF THE SESSION",
    heading: "A real person records.",
    headingMuted: "A real person decides.",
    intro:
      "Every study has two people in it: the tester who hits the friction, and the team who watches it happen. nTrust pays the first only when the second approves.",
    cards: [
      {
        role: "THE TESTER",
        title: "Real Solana users, paid straight to their wallet.",
        body: "Testers record their screen and voice on desktop, pin the moments that broke, and keep every dollar of the listed USDC once approved.",
        image: "/images/tester-recording.png",
        imageAlt: "A tester wearing headphones while testing a web app on a laptop",
        photoTag: "SCREEN + VOICE, RECORDING",
        strip: ["5-min desktop recording", "$25 USDC per approval", "Paid to your wallet"],
      },
      {
        role: "THE TEAM RUNNING THE TEST",
        title: "Watch real friction, approve only what helps.",
        body: "Founders and UX leads review the pinned clips, approve the sessions that delivered, and unused or rejected slots return to the study vault.",
        image: "/images/founder-reviewing.png",
        imageAlt: "A product lead reviewing a recorded user test session",
        photoTag: "REVIEW, AWAITING APPROVAL",
        strip: ["Clip 00:42 pinned", "$30 USDC per approval", "Rejected slots refund"],
      },
    ],
  },
  comparison: {
    eyebrow: "WHY IT IS DIFFERENT",
    heading: "Product rules,",
    headingMuted: "not adjectives.",
    intro:
      "Every promise on this page maps to something you can check: a vault address, a receipt, a refund. No pooled treasury, no payout before review.",
    tableTitle: "nTrust vs. legacy panels",
    tableKicker: "SIDE-BY-SIDE LEDGER",
    trustFundCol: "nTrust",
    legacyCol: "LEGACY PANELS",
    tableFoot: "Every row is checkable on devnet",
    rows: [
      { dim: "Custody", trust: "Per-study PDA escrow", legacy: "Pooled treasury" },
      { dim: "Payout timing", trust: "Approve-before-payout", legacy: "Pay upfront for fluff" },
      { dim: "Tester share", trust: "100% to tester", legacy: "Hidden platform cuts" },
      { dim: "Who tests", trust: "Real on-chain Solana users", legacy: "Professional survey clickers" },
    ],
    receiptLines: [
      { label: "Program ID", value: "HesUzke1…NHZuxJ" },
      { label: "Vault PDA", value: "7xK9vQ2f…m3Qp" },
      { label: "Payout tx", value: "5xK9…m3Qp" },
    ],
    receiptFees: [
      { label: "Tester payout", value: "$25.00 USDC", emphasis: "text-tf-escrow" },
    ],
  },
  stepsShowcase: {
    eyebrow: "UNDER THE HOOD",
    heading: "Three steps.",
    headingMuted: "Funds stay traceable.",
    items: [
      {
        id: "01",
        title: "Fund into a lane",
        body: "Lock the study budget in its own vault before a single session starts.",
      },
      {
        id: "02",
        title: "Record on desktop",
        body: "Testers record screen and voice in a desktop browser. No extension.",
      },
      {
        id: "03",
        title: "Approve to pay",
        body: "Approve a recording to release USDC. Rejected slots reopen and refund.",
      },
    ],
  },
  fees: {
    eyebrow: "PRICING IN PLAIN USDC",
    heading: "Two sides.",
    headingMuted: "One currency.",
    intro:
      "Listed in USDC before anyone records. No credits, no annual contract, and unused balance returns to the team.",
    sides: {
      tester: {
        title: "Testers",
        amount: "25",
        note: "Per approved study, paid to your wallet on approval. Plain USDC, not points or credits.",
      },
      team: {
        title: "Teams",
        amount: "30",
        note: "Per vetted tester, charged only on approved sessions.",
      },
    },
    rows: [
      {
        key: "STUDY PACKS",
        value: "$199 / 5 testers · $349 / 10 testers (plain USDC, no credits)",
      },
      {
        key: "FOUNDING LAUNCH",
        value: "First 10 Solana teams on the waitlist lock in launch pricing at go-live",
      },
      {
        key: "REFUNDS",
        value: "Rejected or unfilled slots return unused USDC to the team",
      },
    ],
    footNote: "LAUNCH PRICING, SUBJECT TO CHANGE BEFORE MAINNET",
  },
  closing: {
    heading: "Get early access",
    headingMuted: "when we go live.",
    body: "We'll email you once, when early access opens.",
    devnetNote: "Pre-launch. Demos run on Solana devnet with test USDC",
  },
  forTesters: {
    kicker: "For testers",
    heading: "Real Solana users, paid to the wallet you connect.",
    body: "Record screen and voice in your desktop browser. Pin the moments that broke. Keep every dollar of the listed USDC once a team approves the session.",
    bullets: [
      "Desktop browser sessions, no extension",
      "Screen and microphone capture",
      "$25 USDC per approved study, paid on approval",
    ],
    cta: "Join the tester waitlist",
    image: "/images/tester-recording.png",
    imageAlt: "A tester wearing headphones while testing a web app on a laptop",
  },
  forTeams: {
    kicker: "For teams",
    heading: "Watch real friction. Pay only for sessions you approve.",
    body: "Vetted Solana users try your onboarding, swap, or checkout flows. You review pinned clips and approve the recordings that delivered. Unused or rejected slots return to the study vault.",
    bullets: [
      "$30 USDC per approved session",
      "Study packs: $199 for 5 sessions, $349 for 10",
      "Founding launch pricing for the first 10 Solana teams on the waitlist",
    ],
    cta: "Join the brand waitlist",
    image: "/images/founder-reviewing.png",
    imageAlt: "A product lead reviewing a recorded user test session",
    moneyMapLink: "Read the full money map",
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
  title: "How nTrust handles your money",
  intro:
    "nTrust connects brands and remote testers for unmoderated screen-and-mic sessions, with study budgets held in USDC on Solana, not in an opaque company wallet. You sign with your own wallet; on-chain rules decide when funds move.",
  waitlistNote:
    "While the site is in pre-launch waitlist mode, the marketplace and wallet flows may be limited to devnet demos with test USDC. Mainnet USDC payouts begin when we announce live launch.",
} as const;

export const pressPageCopy = {
  kicker: "Press",
  headline: "Name, colors, and copy you can reprint.",
  subhead: "Light theme, USDC blue, no fake logos. If a lockup is not on this page, do not invent one.",
  boilerplate:
    "nTrust is a Solana marketplace for unmoderated remote usability tests paid in plain USDC. Brands lock study budgets in isolated vaults. Testers keep 100% of the listed payout; a buyer-side platform fee (20% list) is charged on top when a brand approves. There is no email-first signup: a wallet session is the account.",
  boilerplateWaitlistSuffix:
    " The product is in a pre-launch waitlist phase; public demos may use Solana devnet and test USDC until mainnet go-live.",
} as const;