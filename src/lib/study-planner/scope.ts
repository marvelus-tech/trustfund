import {
  PRODUCT_TYPES,
  STUDY_GOALS,
  STUDY_STAGES,
  USER_SEGMENTS,
  resolveEnum,
  truncateNotes,
  type ProductType,
  type StudyGoal,
  type StudyStage,
  type UserSegment,
} from "./enums";
import { buildScopeId } from "./scope-id";
import { screenerForUserSegment } from "./screener";
import { recommendedSampleSize, resolveTemplate } from "./templates";

export const STUDY_SESSION_METHOD =
  "Unmoderated remote session in a desktop browser with screen and voice recording.";

export type ScopeInput = {
  product_type?: unknown;
  goal?: unknown;
  user_segment?: unknown;
  stage?: unknown;
  notes?: unknown;
};

export type ScopeResult = {
  study_title: string;
  objective: string;
  method: string;
  tasks: string[];
  screener_criteria: string[];
  recommended_sample_size: number;
  session_minutes: number;
  turnaround: string;
  follow_up_questions: string[];
  scope_id: string;
  normalized: {
    product_type: ProductType;
    goal: StudyGoal;
    user_segment: UserSegment;
    stage: StudyStage;
  };
  notes?: string[];
};

export function scopeSolanaStudy(raw: ScopeInput = {}): ScopeResult {
  const notes: string[] = [];
  const product = resolveEnum(raw.product_type, PRODUCT_TYPES, "other");
  const goal = resolveEnum(raw.goal, STUDY_GOALS, "general_feedback");
  const segment = resolveEnum(raw.user_segment, USER_SEGMENTS, "general");
  const stage = resolveEnum(raw.stage, STUDY_STAGES, "mainnet_beta");
  for (const n of [product.note, goal.note, segment.note, stage.note]) {
    if (n) notes.push(n);
  }

  const freeText = truncateNotes(raw.notes);
  const template = resolveTemplate(product.value, goal.value);
  const tasks = template.tasks.slice(0, 7);
  while (tasks.length < 5 && template.tasks.length > tasks.length) {
    tasks.push(template.tasks[tasks.length]!);
  }

  const sample = recommendedSampleSize(goal.value, segment.value);
  const scopeId = buildScopeId({
    product_type: product.value,
    goal: goal.value,
    user_segment: segment.value,
    stage: stage.value,
    notes: freeText,
  });

  return {
    study_title: template.title,
    objective: template.objective,
    method: STUDY_SESSION_METHOD,
    tasks,
    screener_criteria: screenerForUserSegment(template.screener, segment.value),
    recommended_sample_size: sample,
    session_minutes: 15,
    turnaround: "Results within 48 hours of study launch.",
    follow_up_questions: template.followUps,
    scope_id: scopeId,
    normalized: {
      product_type: product.value,
      goal: goal.value,
      user_segment: segment.value,
      stage: stage.value,
    },
    notes: notes.length ? notes : undefined,
  };
}

export function formatScopeText(result: ScopeResult): string {
  const lines: string[] = [
    result.study_title,
    "",
    result.objective,
    "",
    "Method",
    result.method,
    "",
    "Tasks",
    ...result.tasks.map((t, i) => `${i + 1}. ${t}`),
    "",
    "Screener (vetted Solana users)",
    ...result.screener_criteria.map((s) => `- ${s}`),
    "",
    `Sample size: ${result.recommended_sample_size} vetted Solana users`,
    `Session length: about ${result.session_minutes} minutes`,
    `Turnaround: ${result.turnaround}`,
    "",
    "Follow-up questions",
    ...result.follow_up_questions.map((q) => `- ${q}`),
    "",
    `Scope ID: ${result.scope_id}`,
  ];
  if (result.notes?.length) {
    lines.push("", "Notes", ...result.notes.map((n) => `- ${n}`));
  }
  return lines.join("\n");
}