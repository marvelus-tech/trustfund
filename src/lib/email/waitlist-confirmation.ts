import { buildUnsubscribeUrl } from "@/lib/email/links";
import { deliverEmail } from "@/lib/email/deliver";
import { renderWaitlistBrandEmail } from "@/lib/email/templates/waitlist-brand";
import { renderWaitlistTesterEmail } from "@/lib/email/templates/waitlist-tester";
import type { TesterReferralPayload, UpsertWaitlistResult } from "@/lib/waitlist-persist";
import type { WaitlistSubmitInput } from "@/lib/waitlist-schema";

export type WaitlistConfirmationPayload = {
  email: string;
  segment: WaitlistSubmitInput["segment"];
  unsubscribeToken: string;
  referral?: TesterReferralPayload;
};

export function buildWaitlistConfirmationPayload(
  input: WaitlistSubmitInput,
  result: UpsertWaitlistResult,
): WaitlistConfirmationPayload | null {
  if (!result.created || !result.unsubscribeToken) return null;
  return {
    email: input.email,
    segment: input.segment,
    unsubscribeToken: result.unsubscribeToken,
    referral: result.referral,
  };
}

export async function sendWaitlistConfirmationEmail(
  payload: WaitlistConfirmationPayload,
): Promise<{ sent: boolean }> {
  const unsubscribeUrl = buildUnsubscribeUrl(payload.unsubscribeToken);

  const rendered =
    payload.segment === "brand"
      ? renderWaitlistBrandEmail({ unsubscribeUrl })
      : renderWaitlistTesterEmail({
          unsubscribeUrl,
          referralUrl: payload.referral?.referralUrl,
        });

  const outcome = await deliverEmail({
    to: payload.email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
  });

  return { sent: outcome.sent };
}