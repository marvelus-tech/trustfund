import {
  sendWaitlistConfirmationEmail,
  type WaitlistConfirmationPayload,
} from "@/lib/email/waitlist-confirmation";

/** Runs inside next/server `after()` — must return a Promise so the send is awaited. */
export async function runWaitlistConfirmationAfterSend(
  payload: WaitlistConfirmationPayload,
): Promise<void> {
  try {
    const outcome = await sendWaitlistConfirmationEmail(payload);
    if (outcome.sent && outcome.resendId) {
      console.info("[waitlist] confirmation email sent", {
        resendId: outcome.resendId,
        segment: payload.segment,
      });
      return;
    }
    if (!outcome.sent) {
      console.warn("[waitlist] confirmation email not sent", {
        reason: outcome.reason,
        segment: payload.segment,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[waitlist] confirmation email failed:", message);
  }
}