import {
  buildCryptoUsers2027Draft,
  CRYPTO_USERS_2027_SLUG,
  CRYPTO_USERS_2027_TEMPLATE_ID,
  CRYPTO_USERS_2027_TITLE,
  cryptoUsers2027FormSettings,
} from "./crypto-users-2027";
import { formDraftSchema, type FormDraftSchema } from "@/lib/forms/schema";
import type { FormSettings } from "@/lib/forms/settings";

export type FormTemplateDefinition = {
  id: string;
  title: string;
  suggestedSlug: string;
  buildDraft: () => FormDraftSchema;
  settings: FormSettings;
  description: string;
};

const templates: FormTemplateDefinition[] = [
  {
    id: CRYPTO_USERS_2027_TEMPLATE_ID,
    title: CRYPTO_USERS_2027_TITLE,
    suggestedSlug: CRYPTO_USERS_2027_SLUG,
    buildDraft: buildCryptoUsers2027Draft,
    settings: { ...cryptoUsers2027FormSettings },
    description: "Six-question crypto outlook survey for X reply campaigns. Includes dual end-screen CTAs.",
  },
];

export function listFormTemplates(): FormTemplateDefinition[] {
  return templates;
}

export function getFormTemplate(id: string): FormTemplateDefinition | undefined {
  return templates.find((t) => t.id === id);
}

export function assertValidTemplateDraft(def: FormTemplateDefinition): void {
  const draft = def.buildDraft();
  const parsed = formDraftSchema.safeParse(draft);
  if (!parsed.success) {
    throw new Error(`Template ${def.id} draft invalid: ${parsed.error.message}`);
  }
}

for (const t of templates) {
  assertValidTemplateDraft(t);
}