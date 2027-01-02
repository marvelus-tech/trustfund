const DEFAULT_INBOX_ID = "marvelus@agentmail.to";
const DEFAULT_REPLY_TO = "hello@ntrust.ing";

export function getAgentMailApiKey(): string | null {
  const key = process.env.AGENTMAIL_API_KEY?.trim();
  return key || null;
}

export function getAgentMailInboxId(): string {
  return process.env.AGENTMAIL_INBOX_ID?.trim() || DEFAULT_INBOX_ID;
}

export function getEmailReplyTo(): string {
  return process.env.EMAIL_REPLY_TO?.trim() || DEFAULT_REPLY_TO;
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(getAgentMailApiKey());
}