import type { FormDraftSchema } from "@/lib/forms/schema";
import { FORM_SCHEMA_VERSION } from "@/lib/forms/schema";

export const CRYPTO_USERS_2027_TEMPLATE_ID = "crypto-users-2027";
export const CRYPTO_USERS_2027_SLUG = "crypto-users-2027";
export const CRYPTO_USERS_2027_TITLE = "Crypto users heading into 2027";
export const CRYPTO_SURVEY_WAITLIST_SOURCE = "crypto-survey-2027";

const brandWaitlist = `/?segment=brand&src=${CRYPTO_SURVEY_WAITLIST_SOURCE}#waitlist`;
const testerWaitlist = `/?segment=tester&src=${CRYPTO_SURVEY_WAITLIST_SOURCE}#waitlist`;

export function buildCryptoUsers2027Draft(): FormDraftSchema {
  return {
    schemaVersion: FORM_SCHEMA_VERSION,
    layout: "FOCUSED_FLOW",
    logic: [],
    blocks: [
      {
        key: "welcome",
        type: "welcome",
        title: CRYPTO_USERS_2027_TITLE,
        body: "Six quick questions. About 2 minutes. No wallet needed.",
        estimatedMinutes: 2,
        buttonLabel: "Start",
      },
      {
        key: "q1_2026",
        type: "single_choice",
        title: "How did 2026 treat you in crypto?",
        required: true,
        options: [
          { id: "better", label: "Better than expected" },
          { id: "expected", label: "About as expected" },
          { id: "worse", label: "Worse than expected" },
          { id: "new", label: "I only joined in 2026" },
        ],
      },
      {
        key: "q2_2027_feel",
        type: "single_choice",
        title: "How do you feel about crypto in 2027?",
        required: true,
        options: [
          { id: "bullish", label: "Very bullish" },
          { id: "cautious", label: "Cautiously optimistic" },
          { id: "unsure", label: "Unsure" },
          { id: "bearish", label: "Bearish" },
        ],
      },
      {
        key: "q3_theme",
        type: "single_choice",
        title: "Which theme do you think matters most in 2027?",
        required: true,
        options: [
          { id: "stablecoins", label: "Stablecoin payments" },
          { id: "agents", label: "AI agents" },
          { id: "rwa", label: "RWA (tokenized assets)" },
          { id: "security", label: "Security and self custody" },
          { id: "consumer", label: "Consumer apps" },
          { id: "other", label: "Something else" },
        ],
      },
      {
        key: "q4_chains",
        type: "multiple_choice",
        title: "Which chains do you use most?",
        required: true,
        options: [
          { id: "solana", label: "Solana" },
          { id: "ethereum", label: "Ethereum" },
          { id: "base", label: "Base" },
          { id: "bitcoin", label: "Bitcoin" },
          { id: "other", label: "Other" },
        ],
      },
      {
        key: "q5_fix",
        type: "single_choice",
        title: "What should crypto apps fix first?",
        required: true,
        options: [
          { id: "clarity", label: "Clearer screens and wording" },
          { id: "onboarding", label: "Easier onboarding" },
          { id: "signing", label: "Safer signing and approvals" },
          { id: "support", label: "Better support when things go wrong" },
          { id: "costs", label: "Lower costs" },
          { id: "nothing", label: "Nothing major" },
        ],
      },
      {
        key: "q6_tester",
        type: "single_choice",
        title: "Would you test new crypto apps and get paid for your feedback?",
        required: true,
        options: [
          { id: "yes", label: "Yes" },
          { id: "maybe", label: "Maybe" },
          { id: "no", label: "No" },
        ],
      },
      {
        key: "thanks",
        type: "thank_you",
        title: "Thanks for taking part",
        body: "We'll share what crypto users said about 2027. What would you like to do next?",
        primaryChoice: {
          label: "Start a survey of your own",
          helper: "Ask your own audience or users a few questions.",
          waitlistHref: brandWaitlist,
          liveHref: "/forms/new",
        },
        secondaryChoice: {
          label: "Join the nTrust tester list",
          helper: "Get paid in USDC when tests come out.",
          waitlistHref: testerWaitlist,
          liveHref: "/tester",
        },
      },
    ],
  };
}

export const cryptoUsers2027FormSettings = {
  showViralCta: false,
} as const;