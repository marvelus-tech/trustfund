import type { LaunchStatus } from "@/lib/launch";

import type { ThankYouChoice } from "./schema";

/** Resolves waitlist vs live href from launch status; explicit href wins. */
export function resolveThankYouChoiceHref(
  choice: ThankYouChoice | undefined,
  launch: Pick<LaunchStatus, "launched"> | null,
): string | null {
  if (!choice) return null;
  if (choice.href?.trim()) return choice.href.trim();
  const live = launch?.launched === true;
  const path = live ? choice.liveHref?.trim() : choice.waitlistHref?.trim();
  return path || null;
}

export function thankYouBlockUsesDualChoices(block: {
  type: string;
  primaryChoice?: ThankYouChoice;
  secondaryChoice?: ThankYouChoice;
  linkHref?: string;
  linkLabel?: string;
}): boolean {
  if (block.type !== "thank_you") return false;
  if (block.primaryChoice?.label && block.secondaryChoice?.label) return true;
  return false;
}