export const PRODUCT_TYPES = [
  "wallet",
  "dex",
  "perps",
  "nft_marketplace",
  "payments",
  "blink",
  "defi_lending",
  "staking",
  "consumer_app",
  "other",
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];

export const STUDY_GOALS = [
  "onboarding",
  "first_transaction",
  "swap",
  "deposit",
  "withdrawal",
  "trust_and_safety",
  "retention",
  "general_feedback",
] as const;

export type StudyGoal = (typeof STUDY_GOALS)[number];

export const USER_SEGMENTS = [
  "new_to_solana",
  "active_trader",
  "defi_power_user",
  "mobile_first",
  "general",
] as const;

export type UserSegment = (typeof USER_SEGMENTS)[number];

export const STUDY_STAGES = ["prototype", "devnet", "mainnet_beta", "live"] as const;
export type StudyStage = (typeof STUDY_STAGES)[number];

export const QUOTE_DEPTHS = ["quick_tasks", "standard_session", "deep_dive"] as const;
export type QuoteDepth = (typeof QUOTE_DEPTHS)[number];

export const PACK_OPTIONS = ["auto", "starter", "growth", "none"] as const;
export type PackOption = (typeof PACK_OPTIONS)[number];

function normalizeToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

function fuzzyPick<T extends string>(token: string, allowed: readonly T[]): T | null {
  if ((allowed as readonly string[]).includes(token)) return token as T;
  const byInclude = allowed.find(
    (a) => a.includes(token) || token.includes(a.replace(/_/g, "")),
  );
  if (byInclude) return byInclude;
  const aliases: Record<string, string> = {
    nft: "nft_marketplace",
    marketplace: "nft_marketplace",
    lending: "defi_lending",
    defi: "defi_lending",
    app: "consumer_app",
    consumer: "consumer_app",
    trader: "active_trader",
    newcomer: "new_to_solana",
    beginner: "new_to_solana",
    mobile: "mobile_first",
    feedback: "general_feedback",
    safety: "trust_and_safety",
    mainnet: "mainnet_beta",
    beta: "mainnet_beta",
  };
  const alias = aliases[token];
  if (alias && (allowed as readonly string[]).includes(alias)) {
    return alias as T;
  }
  return null;
}

export function resolveEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): { value: T; note?: string } {
  if (value === undefined || value === null || value === "") {
    return { value: fallback, note: `Assumed ${fallback.replace(/_/g, " ")}.` };
  }
  const raw = Array.isArray(value) ? value.map(String).join(" ") : String(value);
  const token = normalizeToken(raw);
  const hit = fuzzyPick(token, allowed);
  if (hit) {
    if (hit === token) return { value: hit };
    return {
      value: hit,
      note: `Mapped "${raw}" to ${hit.replace(/_/g, " ")}.`,
    };
  }
  return {
    value: fallback,
    note: `Unknown value "${raw}". Assumed ${fallback.replace(/_/g, " ")}.`,
  };
}

export function clampTesterCount(value: unknown): { count: number; note?: string } {
  if (value === undefined || value === null || value === "") {
    return { count: 5 };
  }
  const n =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(n)) {
    return { count: 5, note: "Could not read tester count. Using 5." };
  }
  const rounded = Math.round(n);
  if (rounded < 1) {
    return { count: 1, note: "Raised tester count to the minimum of 1." };
  }
  if (rounded > 50) {
    return { count: 50, note: "Capped tester count at 50." };
  }
  if (rounded !== n) {
    return { count: rounded, note: `Rounded tester count to ${rounded}.` };
  }
  return { count: rounded };
}

export function coerceBoolean(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "boolean") return value;
  const s = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "y", "on"].includes(s)) return true;
  if (["0", "false", "no", "n", "off"].includes(s)) return false;
  return fallback;
}

export function truncateNotes(value: unknown, max = 500): string | undefined {
  if (value === undefined || value === null) return undefined;
  const text = String(value).trim();
  if (!text) return undefined;
  return text.length > max ? text.slice(0, max) : text;
}