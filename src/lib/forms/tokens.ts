import { createHash, randomBytes } from "node:crypto";

export function createResumeToken(): { token: string; hash: string } {
  const token = randomBytes(24).toString("base64url");
  const hash = hashResumeToken(token);
  return { token, hash };
}

export function hashResumeToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}