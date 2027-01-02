import {
  getAgentMailApiKey,
  getAgentMailInboxId,
  getEmailReplyTo,
} from "@/lib/email/config";

export type OutboundEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export type DeliverResult = { sent: true } | { sent: false; reason: "missing_api_key" | "error" };

const AGENTMAIL_SEND_URL = "https://api.agentmail.to/v0/inboxes";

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
    return { sent: true };
  }

  const apiKey = getAgentMailApiKey();
  if (!apiKey) {
    console.warn("[email] AGENTMAIL_API_KEY is not set; skipping outbound email");
    return { sent: false, reason: "missing_api_key" };
  }

  const inboxId = getAgentMailInboxId();
  const url = `${AGENTMAIL_SEND_URL}/${encodeURIComponent(inboxId)}/messages/send`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: [email.to],
        subject: email.subject,
        text: email.text,
        html: email.html,
        reply_to: getEmailReplyTo(),
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(
        `[email] AgentMail send failed (${res.status}):`,
        body.slice(0, 300),
      );
      return { sent: false, reason: "error" };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email] Send failed:", message);
    return { sent: false, reason: "error" };
  }
}