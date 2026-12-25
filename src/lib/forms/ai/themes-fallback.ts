export type ThemeQuote = {
  text: string;
  submissionId: string;
  blockKey: string;
  mediaAssetId?: string;
  timestampSeconds?: number;
};

export type ThemeCluster = {
  id: string;
  label: string;
  count: number;
  quotes: ThemeQuote[];
};

const STOP = new Set([
  "the",
  "and",
  "for",
  "that",
  "with",
  "this",
  "you",
  "was",
  "are",
  "have",
  "not",
  "but",
  "from",
  "they",
  "your",
  "our",
  "its",
  "can",
  "get",
  "just",
  "about",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP.has(w));
}

export function clusterTextsFallback(
  items: { text: string; submissionId: string; blockKey: string; mediaAssetId?: string; timestampSeconds?: number }[],
  maxThemes = 8,
): ThemeCluster[] {
  const counts = new Map<string, number>();
  const examples = new Map<string, ThemeQuote[]>();

  for (const item of items) {
    const words = tokenize(item.text);
  const bigrams: string[] = [];
    for (let i = 0; i < words.length - 1; i++) {
      bigrams.push(`${words[i]} ${words[i + 1]}`);
    }
    const keys = bigrams.length > 0 ? bigrams : words.slice(0, 1);
    for (const key of keys) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      const list = examples.get(key) ?? [];
      if (list.length < 3) {
        list.push({
          text: item.text.slice(0, 280),
          submissionId: item.submissionId,
          blockKey: item.blockKey,
          mediaAssetId: item.mediaAssetId,
          timestampSeconds: item.timestampSeconds,
        });
        examples.set(key, list);
      }
    }
  }

  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxThemes);

  return ranked.map(([label, count], i) => ({
    id: `theme_${i + 1}`,
    label,
    count,
    quotes: examples.get(label) ?? [],
  }));
}