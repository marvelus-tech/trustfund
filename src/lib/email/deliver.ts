import { getEmailFrom, getEmailReplyTo, getResendApiKey } from "@/lib/email/config";

export type OutboundEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export type DeliverResult =
  | { sent: true; resendId: string }
  | { sent: false; reason: "missing_api_key" | "error" };

/** Test hook: replace delivery implementation in unit tests. */
let deliverOverride: ((email: OutboundEmail) => Promise<void>) | null = null;

export function __testSetDeliverOverride(
  fn: ((email: OutboundEmail) => Promise<void>) | null,
): void {
  deliverOverride = fn;
}

export function __testResetDeliverOverride(): void {
  deliverOverride = null;
}

export async function deliverEmail(email: OutboundEmail): Promise<DeliverResult> {
  if (deliverOverride) {
    await deliverOverride(email);
    return { sent: true, resendId: "test-override" };
  }

  const apiKey = getResendApiKey();
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY is not set; skipping outbound email");
    return { sent: false, reason: "missing_api_key" };
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: getEmailFrom(),
      to: email.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
      replyTo: getEmailReplyTo(),
    });
    if (result.error) {
      console.error("[email] Resend error:", result.error.message);
      return { sent: false, reason: "error" };
    }
    const resendId = result.data?.id;
    if (!resendId) {
      console.error("[email] Resend returned no message id");
      return { sent: false, reason: "error" };
    }
    return { sent: true, resendId };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email] Send failed:", message);
    return { sent: false, reason: "error" };
  }
}