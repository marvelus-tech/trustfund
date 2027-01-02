import { randomBytes } from "crypto";

export function generateEmailUnsubscribeToken(): string {
  return randomBytes(24).toString("base64url");
}