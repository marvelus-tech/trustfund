import { formDraftSchema, type FormDraftSchema } from "../schema";
import { generateFormDraftFromPrompt } from "./generate-fallback";

export type GenerateFormInput = {
  prompt: string;
  layout?: FormDraftSchema["layout"];
};

export type GenerateFormResult = {
  draft: FormDraftSchema;
  source: "model" | "fallback";
};

const SYSTEM = `You output ONLY valid JSON for an nTrust form draft. Schema:
{
  "schemaVersion": 1,
  "layout": "FOCUSED_FLOW" | "STUDY_SHEET",
  "blocks": [ ... ],
  "logic": []
}
Block types: welcome, short_text, long_text, single_choice, multiple_choice, yes_no, opinion_scale, nps, csat, rating, matrix, number, date, email, url, statement, thank_you, prototype_task, media_reaction.
Each block needs unique "key", type-specific fields, and title. Include welcome and thank_you. Use prototype_task when testing a URL flow. No em dashes. No seed phrase asks.`;

async function generateWithModel(prompt: string, layout: FormDraftSchema["layout"]): Promise<FormDraftSchema | null> {
  const apiKey = process.env.FORMS_AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const baseUrl = process.env.FORMS_AI_BASE_URL?.trim() || "https://api.openai.com/v1";
  const model = process.env.FORMS_AI_MODEL?.trim() || "gpt-4o-mini";
  if (!apiKey) return null;

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Layout: ${layout}. Goal: ${prompt.slice(0, 500)}`,
        },
      ],
    }),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = json.choices?.[0]?.message?.content;
  if (!text) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  const result = formDraftSchema.safeParse(parsed);
  if (!result.success) return null;
  return result.data;
}

export async function generateFormDraft(input: GenerateFormInput): Promise<GenerateFormResult> {
  const layout = input.layout ?? "FOCUSED_FLOW";
  const prompt = input.prompt.trim();
  if (!prompt) {
    return { draft: generateFormDraftFromPrompt("product feedback"), source: "fallback" };
  }

  const modelDraft = await generateWithModel(prompt, layout);
  if (modelDraft) {
    return { draft: modelDraft, source: "model" };
  }
  return { draft: generateFormDraftFromPrompt(prompt, layout), source: "fallback" };
}