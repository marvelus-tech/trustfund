/** Patterns that must never appear in study planner tool output. */

const BANNED_REGEXES: { label: string; re: RegExp }[] = [
  { label: "em dash", re: /[\u2013\u2014]/ },
  { label: "trench", re: /\btrench(es)?\b/i },
  { label: "$25", re: /\$25\b/ },
  { label: "20% fee", re: /20\s*%/ },
  { label: "platform fee", re: /platform fee/i },
  { label: "$5 fee", re: /\$5\b/ },
  { label: "money-map link", re: /\/money-map/i },
];

export function findBannedTerms(text: string): string[] {
  const hits: string[] = [];
  for (const { label, re } of BANNED_REGEXES) {
    if (re.test(text)) hits.push(label);
  }
  return hits;
}

export function assertNoBannedTerms(text: string): void {
  const hits = findBannedTerms(text);
  if (hits.length > 0) {
    throw new Error(`Banned terms in output: ${hits.join(", ")}`);
  }
}