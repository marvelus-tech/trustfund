import type { ThemeCluster } from "./themes-fallback";
import { clusterTextsFallback } from "./themes-fallback";

export type TextInsightInput = {
  text: string;
  submissionId: string;
  blockKey: string;
  mediaAssetId?: string;
  timestampSeconds?: number;
};

export type ThemesResult = {
  themes: ThemeCluster[];
  source: "model" | "fallback";
};

const SYSTEM = `You cluster open-ended survey responses into concise themes. Output ONLY JSON:
{
  "themes": [
    { "id": "theme_1", "label": "short theme title", "count": 3, "quoteIndices": [0, 2] }
  ]
}
Use 3 to 10 themes. quoteIndices refer to the input quotes array (0-based). No em dashes.`;

async function clusterWithModel(quotes: TextInsightInput[]): Promise<ThemeCluster[] | null> {
  const apiKey = process.env.FORMS_AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const baseUrl = process.env.FORMS_AI_BASE_URL?.trim() || "https://api.openai.com/v1";
  const model = process.env.FORMS_AI_MODEL?.trim() || "gpt-4o-mini";
  if (!apiKey || quotes.length === 0) return null;

  const payload = quotes.slice(0, 80).map((q, i) => ({ i, text: q.text.slice(0, 400) }));

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: JSON.stringify({ quotes: payload }) },
      ],
    }),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = json.choices?.[0]?.message?.content;
  if (!text) return null;

  let parsed: { themes?: { id: string; label: string; count: number; quoteIndices?: number[] }[] };
  try {
    parsed = JSON.parse(text) as typeof parsed;
  } catch {
    return null;
  }

  const themes: ThemeCluster[] = [];
  for (const t of parsed.themes ?? []) {
    const selected = (t.quoteIndices ?? [])
      .map((idx) => quotes[idx])
      .filter(Boolean)
      .slice(0, 3)
      .map((q) => ({
        text: q!.text.slice(0, 280),
        submissionId: q!.submissionId,
        blockKey: q!.blockKey,
        mediaAssetId: q!.mediaAssetId,
        timestampSeconds: q!.timestampSeconds,
      }));
    themes.push({
      id: t.id || `theme_${themes.length + 1}`,
      label: t.label,
      count: t.count || selected.length,
      quotes: selected,
    });
  }
  return themes.length ? themes : null;
}

export async function buildThemeInsights(items: TextInsightInput[]): Promise<ThemesResult> {
  if (items.length === 0) {
    return { themes: [], source: "fallback" };
  }
  const modelThemes = await clusterWithModel(items);
  if (modelThemes) {
    return { themes: modelThemes, source: "model" };
  }
  return { themes: clusterTextsFallback(items), source: "fallback" };
}