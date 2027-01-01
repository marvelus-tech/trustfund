import type { ProductType, StudyGoal } from "./enums";

type TaskTemplate = {
  title: string;
  objective: string;
  tasks: string[];
  screener: string[];
  followUps: string[];
};

const BASE_SCREENER = [
  "Uses a Solana wallet regularly (not brand new to the chain).",
  "Completed an on-chain transaction in the last 30 days.",
  "Comfortable sharing screen and microphone in a desktop browser.",
];

const BASE_FOLLOW_UPS = [
  "What felt unclear or slow during the flow?",
  "Where would you stop or abandon if this were your own money?",
  "What would you change before recommending this to a friend?",
];

const LIBRARY: Record<string, TaskTemplate> = {
  "dex:swap": {
    title: "DEX swap usability study",
    objective: "Validate that vetted Solana users can complete a swap and understand fees and price impact.",
    tasks: [
      "Connect your usual wallet.",
      "Find the token you want to buy.",
      "Swap 20 USDC to SOL (or a small test amount on devnet).",
      "Explain the fees and price impact shown before you confirm.",
      "Confirm the swap.",
      "Check that the result matches what you expected.",
    ],
    screener: [
      ...BASE_SCREENER,
      "Has swapped on a Solana DEX at least once.",
    ],
    followUps: BASE_FOLLOW_UPS,
  },
  "wallet:onboarding": {
    title: "Wallet onboarding study",
    objective: "See whether new and returning Solana users can connect, fund, and finish a first action.",
    tasks: [
      "Install or open the wallet experience as a new user would.",
      "Create or restore access without sharing a seed phrase on camera.",
      "Connect to the product site.",
      "Receive or locate a small devnet or capped mainnet balance.",
      "Send or sign your first transaction.",
      "Explain in your own words what you just approved.",
    ],
    screener: [
      ...BASE_SCREENER,
      "Willing to use devnet or a capped amount for testing.",
    ],
    followUps: BASE_FOLLOW_UPS,
  },
  "blink:general_feedback": {
    title: "Blink and Actions flow study",
    objective: "Test whether users understand the action preview, amount, and confirmation for a Blink.",
    tasks: [
      "Open the shared Blink link in a desktop browser.",
      "Read the action preview and state what will happen on chain.",
      "Choose amounts or options if offered.",
      "Connect your wallet when prompted.",
      "Sign or confirm the action.",
      "Verify the outcome in the wallet or explorer view.",
    ],
    screener: [...BASE_SCREENER, "Has used wallet-connected actions before."],
    followUps: BASE_FOLLOW_UPS,
  },
  "perps:first_transaction": {
    title: "Perps order entry study",
    objective: "Check that traders can place an order, read margin and liquidation cues, and exit safely.",
    tasks: [
      "Connect your wallet and open the trading surface.",
      "Select a market and size a small test order.",
      "Explain margin, fees, and liquidation warnings shown.",
      "Submit the order and confirm in the wallet.",
      "Open the position summary and describe risk in your own words.",
      "Close or reduce the position using the product controls.",
    ],
    screener: [
      ...BASE_SCREENER,
      "Has traded perps or spot with leverage before.",
    ],
    followUps: BASE_FOLLOW_UPS,
  },
};

const PRODUCT_FALLBACK: Partial<Record<ProductType, TaskTemplate>> = {
  wallet: LIBRARY["wallet:onboarding"],
  dex: LIBRARY["dex:swap"],
  blink: LIBRARY["blink:general_feedback"],
  perps: LIBRARY["perps:first_transaction"],
  nft_marketplace: {
    title: "NFT marketplace browse and buy study",
    objective: "Observe how collectors discover, inspect, and purchase an NFT listing.",
    tasks: [
      "Connect your wallet.",
      "Find a collection or listing you would consider buying.",
      "Open item details and explain price, royalty, and fees.",
      "Start checkout and review the wallet prompt.",
      "Complete or cancel before spending more than your test cap.",
      "Describe trust signals you used to decide.",
    ],
    screener: [...BASE_SCREENER, "Has viewed NFT marketplaces on Solana."],
    followUps: BASE_FOLLOW_UPS,
  },
  payments: {
    title: "Solana payments checkout study",
    objective: "Test paying with USDC or SOL through the hosted checkout.",
    tasks: [
      "Start a payment from the merchant flow.",
      "Choose asset and review the total.",
      "Connect wallet and approve.",
      "Confirm receipt or success state in the UI.",
      "Explain what would make you trust this checkout again.",
    ],
    screener: BASE_SCREENER,
    followUps: BASE_FOLLOW_UPS,
  },
  defi_lending: {
    title: "DeFi lending deposit study",
    objective: "See if users can supply assets and understand yield and risk labels.",
    tasks: [
      "Connect wallet and open supply/borrow.",
      "Select an asset and review APY and warnings.",
      "Deposit a capped test amount.",
      "Locate your position balance after confirmation.",
      "Describe risks shown in the interface.",
    ],
    screener: [...BASE_SCREENER, "Has used a lending app on any chain."],
    followUps: BASE_FOLLOW_UPS,
  },
  staking: {
    title: "Staking flow study",
    objective: "Validate stake amount entry, validator choice, and unstake visibility.",
    tasks: [
      "Connect wallet.",
      "Choose stake amount and validator or LST route.",
      "Read unlock or cooldown copy aloud.",
      "Confirm stake in wallet.",
      "Find where unstake or withdrawals live in the UI.",
    ],
    screener: BASE_SCREENER,
    followUps: BASE_FOLLOW_UPS,
  },
  consumer_app: {
    title: "Consumer app core loop study",
    objective: "Watch how Solana users complete the primary in-app loop.",
    tasks: [
      "Sign in or connect as instructed.",
      "Complete the main action the team cares about this week.",
      "Find help or settings if you get stuck.",
      "Repeat the action once to note consistency.",
      "Rate clarity of rewards, fees, or limits shown.",
    ],
    screener: BASE_SCREENER,
    followUps: BASE_FOLLOW_UPS,
  },
  other: {
    title: "Solana product usability study",
    objective: "Capture friction in the critical path for vetted Solana users.",
    tasks: [
      "Connect your wallet to the product.",
      "Complete the primary task described by the team.",
      "Note any warnings, fees, or confirmations.",
      "Recover from one deliberate mistake (wrong amount or cancel).",
      "Summarize what worked and what did not.",
    ],
    screener: BASE_SCREENER,
    followUps: BASE_FOLLOW_UPS,
  },
};

function key(product: ProductType, goal: StudyGoal): string {
  return `${product}:${goal}`;
}

export function resolveTemplate(product: ProductType, goal: StudyGoal): TaskTemplate {
  return (
    LIBRARY[key(product, goal)] ??
    PRODUCT_FALLBACK[product] ??
    PRODUCT_FALLBACK.other!
  );
}

export function recommendedSampleSize(goal: StudyGoal, userSegment: string): number {
  if (goal === "retention" || userSegment === "defi_power_user") return 10;
  return 5;
}