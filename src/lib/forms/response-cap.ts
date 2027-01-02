import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import {
  RESPONSE_CAP_ERROR_CODE,
  RESPONDENT_CAP_MESSAGE,
  buildResponseCapSnapshot,
  isFormClosedToNewResponses,
  isOwnAudienceFreeSurvey,
  isSurveyPricingEnforced,
  ownAudienceResponseCap,
} from "@/lib/forms/survey-pricing";

type FormWithOwner = {
  id: string;
  kind: import("@prisma/client").FormKind;
  surveyTier: import("@prisma/client").FormSurveyTier;
  responseCapReachedAt: Date | null;
  owner: { isFounding: boolean };
};

export async function countCompleteFormResponses(
  formId: string,
  client: Prisma.TransactionClient | typeof prisma = prisma,
): Promise<number> {
  return client.formSubmission.count({
    where: { formId, status: "COMPLETE" },
  });
}

export async function getFormResponseCapSnapshot(formId: string): Promise<
  ReturnType<typeof buildResponseCapSnapshot> & { formId: string }
> {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    include: { owner: { select: { isFounding: true } } },
  });
  if (!form) {
    throw new Error("Form not found");
  }
  const enforced = isSurveyPricingEnforced();
  const completeCount = await countCompleteFormResponses(formId);
  const snap = buildResponseCapSnapshot({
    enforced,
    form,
    owner: form.owner,
    completeCount,
  });
  return { formId, ...snap };
}

export type ResponseCapGateResult =
  | { ok: true; completeCount: number; cap: number | null }
  | { ok: false; code: typeof RESPONSE_CAP_ERROR_CODE; message: string; status: number };

export async function assertNewResponseAllowed(
  form: FormWithOwner,
  client?: Prisma.TransactionClient,
): Promise<ResponseCapGateResult> {
  if (!isSurveyPricingEnforced()) {
    return { ok: true, completeCount: 0, cap: null };
  }
  if (!isOwnAudienceFreeSurvey(form)) {
    return { ok: true, completeCount: 0, cap: null };
  }
  if (isFormClosedToNewResponses(form)) {
    return {
      ok: false,
      code: RESPONSE_CAP_ERROR_CODE,
      message: RESPONDENT_CAP_MESSAGE,
      status: 403,
    };
  }

  const db = client ?? prisma;
  const completeCount = await countCompleteFormResponses(form.id, db);
  const cap = ownAudienceResponseCap(form.owner);
  if (completeCount >= cap) {
    return {
      ok: false,
      code: RESPONSE_CAP_ERROR_CODE,
      message: RESPONDENT_CAP_MESSAGE,
      status: 403,
    };
  }
  return { ok: true, completeCount, cap };
}

/** Call inside a transaction after marking a submission COMPLETE. */
export async function maybeMarkResponseCapReached(
  tx: Prisma.TransactionClient,
  form: FormWithOwner,
): Promise<void> {
  if (!isSurveyPricingEnforced() || !isOwnAudienceFreeSurvey(form)) return;
  if (form.responseCapReachedAt) return;

  const completeCount = await countCompleteFormResponses(form.id, tx);
  const cap = ownAudienceResponseCap(form.owner);
  if (completeCount < cap) return;

  await tx.form.update({
    where: { id: form.id },
    data: { responseCapReachedAt: new Date() },
  });
  await tx.formEvent.create({
    data: {
      formId: form.id,
      type: "response_cap_reached",
    },
  });
}