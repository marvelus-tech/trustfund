import { SITE_URL } from "@/lib/site";

import {
  PACK_OPTIONS,
  PRODUCT_TYPES,
  STUDY_GOALS,
  USER_SEGMENTS,
  clampTesterCount,
  resolveEnum,
  type PackOption,
  type ProductType,
  type StudyGoal,
  type UserSegment,
} from "./enums";
import { scopeSolanaStudy } from "./scope";

export type HandoffAttribution = "chatgpt" | "study_planner_web";

export type HandoffInput = {
  scope_id?: unknown;
  product_type?: unknown;
  goal?: unknown;
  user_segment?: unknown;
  tester_count?: unknown;
  pack?: unknown;
  /** Web UI should pass study_planner_web; agents default to chatgpt. */
  attribution?: HandoffAttribution;
};

export type HandoffResult = {
  url: string;
  description: string;
  scope_id: string;
  notes?: string[];
};

function packCodeForCount(count: number, pack: PackOption): string | undefined {
  if (pack === "starter") return "starter";
  if (pack === "growth") return "growth";
  if (pack === "none") return undefined;
  if (count >= 10) return "growth";
  if (count >= 5) return "starter";
  return undefined;
}

export function createStudyHandoffLink(raw: HandoffInput = {}): HandoffResult {
  const notes: string[] = [];
  const product = resolveEnum(raw.product_type, PRODUCT_TYPES, "other");
  const goal = resolveEnum(raw.goal, STUDY_GOALS, "general_feedback");
  const segment = resolveEnum(raw.user_segment, USER_SEGMENTS, "general");
  const count = clampTesterCount(raw.tester_count);
  const pack = resolveEnum(raw.pack, PACK_OPTIONS, "auto");
  for (const n of [product.note, goal.note, segment.note, count.note, pack.note]) {
    if (n) notes.push(n);
  }

  let scopeId =
    typeof raw.scope_id === "string" && raw.scope_id.trim()
      ? raw.scope_id.trim().slice(0, 64)
      : "";

  if (!scopeId) {
    const scoped = scopeSolanaStudy({
      product_type: product.value,
      goal: goal.value,
      user_segment: segment.value,
    });
    scopeId = scoped.scope_id;
    notes.push("Generated a scope ID from your product and goal inputs.");
  }

  const attribution: HandoffAttribution =
    raw.attribution === "study_planner_web" ? "study_planner_web" : "chatgpt";

  const isWeb = attribution === "study_planner_web";

  const params = new URLSearchParams({
    segment: "brand",
    src: isWeb ? "study-planner" : "chatgpt",
    utm_source: isWeb ? "ntrust_site" : "chatgpt",
    utm_medium: isWeb ? "web" : "plugin",
    utm_campaign: "study_planner",
    product: product.value,
    goal: goal.value,
    segment_users: segment.value,
    testers: String(count.count),
    scope: scopeId,
  });

  const packCode = packCodeForCount(count.count, pack.value);
  if (packCode) params.set("pack", packCode);

  const url = `${SITE_URL}/?${params.toString()}#waitlist`;

  return {
    url,
    description:
      "Opens the nTrust brand waitlist with your study scope pre-filled. Add a name and email to save your spot.",
    scope_id: scopeId,
    notes: notes.length ? notes : undefined,
  };
}

export function formatHandoffText(result: HandoffResult): string {
  const lines = [
    result.description,
    "",
    result.url,
    "",
    `Scope ID: ${result.scope_id}`,
  ];
  if (result.notes?.length) {
    lines.push("", "Notes", ...result.notes.map((n) => `- ${n}`));
  }
  return lines.join("\n");
}

export type HandoffQueryParams = {
  product?: ProductType;
  goal?: StudyGoal;
  segment_users?: UserSegment;
  testers?: string;
  pack?: string;
  scope?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

export function buildWaitlistPrefillFromSearchParams(
  params: URLSearchParams,
): {
  whatToTest: string;
  handoff: {
    product?: string;
    goal?: string;
    userSegment?: string;
    testers?: number;
    pack?: string;
    scopeId?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  };
} {
  const product = params.get("product") ?? undefined;
  const goal = params.get("goal") ?? undefined;
  const userSegment = params.get("segment_users") ?? undefined;
  const testersRaw = params.get("testers");
  const pack = params.get("pack") ?? undefined;
  const scopeId = params.get("scope") ?? undefined;
  const testers = testersRaw ? clampTesterCount(testersRaw).count : undefined;

  const parts: string[] = [];
  if (product) parts.push(`Product: ${product.replace(/_/g, " ")}`);
  if (goal) parts.push(`Goal: ${goal.replace(/_/g, " ")}`);
  if (userSegment) parts.push(`User segment: ${userSegment.replace(/_/g, " ")}`);
  if (testers) parts.push(`Testers: ${testers}`);
  if (pack) parts.push(`Pack: ${pack}`);
  if (scopeId) parts.push(`Scope ID: ${scopeId}`);

  const whatToTest =
    parts.length > 0
      ? `Study planner handoff\n${parts.join("\n")}`
      : "";

  return {
    whatToTest,
    handoff: {
      product,
      goal,
      userSegment,
      testers,
      pack,
      scopeId,
      utmSource: params.get("utm_source") ?? undefined,
      utmMedium: params.get("utm_medium") ?? undefined,
      utmCampaign: params.get("utm_campaign") ?? undefined,
    },
  };
}