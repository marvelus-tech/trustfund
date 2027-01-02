import type { ProductType, StudyGoal, UserSegment } from "./enums";

export const PRODUCT_LABELS: Record<ProductType, string> = {
  wallet: "Wallet",
  dex: "DEX",
  perps: "Perps",
  nft_marketplace: "NFT marketplace",
  payments: "Payments",
  blink: "Blink",
  defi_lending: "DeFi lending",
  staking: "Staking",
  consumer_app: "Consumer app",
  other: "Other",
};

export const GOAL_LABELS: Record<StudyGoal, string> = {
  onboarding: "Onboarding",
  first_transaction: "First transaction",
  swap: "Swap",
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  trust_and_safety: "Trust and safety",
  retention: "Retention",
  general_feedback: "General feedback",
};

export const SEGMENT_LABELS: Record<UserSegment, string> = {
  new_to_solana: "New to Solana",
  active_trader: "Active traders",
  defi_power_user: "DeFi power users",
  mobile_first: "Mobile first",
  general: "General",
};