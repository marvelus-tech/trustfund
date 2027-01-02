import type { UserSegment } from "./enums";

/** Align screener copy with the selected audience (fixes newcomer vs BASE_SCREENER conflict). */
export function screenerForUserSegment(base: string[], segment: UserSegment): string[] {
  if (segment !== "new_to_solana") {
    return base;
  }

  const withoutVeteranLines = base.filter(
    (line) =>
      !/not brand new to the chain/i.test(line) &&
      !/Completed an on-chain transaction in the last 30 days/i.test(line),
  );

  return [
    "New or early on Solana (first wallet or first few on-chain steps).",
    "Comfortable sharing screen and microphone in a desktop browser.",
    ...withoutVeteranLines.filter(
      (line) => !/Comfortable sharing screen and microphone in a desktop browser/i.test(line),
    ),
  ];
}

export function screenerIncludesNewUsers(criteria: string[]): boolean {
  const joined = criteria.join(" ").toLowerCase();
  return !joined.includes("not brand new");
}