import type { Form, FormKind, FormSurveyTier, User } from "@prisma/client";

import { isLiveMode, getLaunchStatus } from "@/lib/launch";
import {
  FOUNDING_OWN_AUDIENCE_RESPONSE_CAP,
  FREE_OWN_AUDIENCE_RESPONSE_CAP,
} from "@/lib/forms/survey-pricing-constants";

/** When own-audience caps and panel pricing rules apply. */
export function isSurveyPricingEnforced(now = Date.now()): boolean {
  if (isLiveMode()) return true;
  return getLaunchStatus(now).launched;
}

export function isOwnAudienceFreeSurvey(form: {
  kind: FormKind;
  surveyTier: FormSurveyTier;
}): boolean {
  return form.kind === "STANDALONE" && form.surveyTier === "OWN_AUDIENCE";
}

export function ownAudienceResponseCap(owner: Pick<User, "isFounding">): number {
  return owner.isFounding ? FOUNDING_OWN_AUDIENCE_RESPONSE_CAP : FREE_OWN_AUDIENCE_RESPONSE_CAP;
}

export function isFormClosedToNewResponses(form: Pick<Form, "responseCapReachedAt">): boolean {
  return form.responseCapReachedAt != null;
}

export type ResponseCapSnapshot = {
  enforced: boolean;
  applies: boolean;
  cap: number | null;
  completeCount: number;
  capReached: boolean;
  foundingAccount: boolean;
};

export function buildResponseCapSnapshot(input: {
  enforced: boolean;
  form: { kind: FormKind; surveyTier: FormSurveyTier; responseCapReachedAt: Date | null };
  owner: Pick<User, "isFounding">;
  completeCount: number;
}): ResponseCapSnapshot {
  const applies =
    input.enforced && isOwnAudienceFreeSurvey(input.form);
  const cap = applies ? ownAudienceResponseCap(input.owner) : null;
  const capReached =
    applies &&
    (input.form.responseCapReachedAt != null ||
      (cap != null && input.completeCount >= cap));

  return {
    enforced: input.enforced,
    applies,
    cap,
    completeCount: input.completeCount,
    capReached,
    foundingAccount: input.owner.isFounding,
  };
}

export const RESPONDENT_CAP_MESSAGE =
  "This survey has reached its response limit and is no longer accepting answers. Thanks for your interest.";

export const RESPONSE_CAP_ERROR_CODE = "response_cap_reached";