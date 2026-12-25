import { createHash } from "crypto";

import type { ProductType, StudyGoal, StudyStage, UserSegment } from "./enums";

export type ScopeIdentity = {
  product_type: ProductType;
  goal: StudyGoal;
  user_segment: UserSegment;
  stage: StudyStage;
  notes?: string;
};

export function buildScopeId(identity: ScopeIdentity): string {
  const normalized = {
    product_type: identity.product_type,
    goal: identity.goal,
    user_segment: identity.user_segment,
    stage: identity.stage,
    notes: (identity.notes ?? "").trim().toLowerCase(),
  };
  return createHash("sha256")
    .update(JSON.stringify(normalized))
    .digest("hex")
    .slice(0, 16);
}