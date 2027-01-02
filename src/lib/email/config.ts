const DEFAULT_FROM = "nTrust <hello@ntrust.ing>";
const DEFAULT_REPLY_TO = "hello@ntrust.ing";

export function getResendApiKey(): string | null {
  const key = process.env.RESEND_API_KEY?.trim();
  return key || null;
}

export function getEmailFrom(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

export function getEmailReplyTo(): string {
  return process.env.EMAIL_REPLY_TO?.trim() || DEFAULT_REPLY_TO;
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(getResendApiKey());
}