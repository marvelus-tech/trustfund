const DEFAULT_FROM = "nTrust <hello@ntrust.ing>";

export function getResendApiKey(): string | null {
  const key = process.env.RESEND_API_KEY?.trim();
  return key || null;
}

export function getEmailFrom(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

export function getEmailReplyTo(): string | undefined {
  const value = process.env.EMAIL_REPLY_TO?.trim();
  return value || undefined;
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(getResendApiKey());
}