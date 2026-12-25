import { z } from "zod";

import type { FormKind } from "@prisma/client";

export const formSettingsSchema = z.object({
  showViralCta: z.boolean().optional(),
  agentDiscoverable: z.boolean().optional(),
});

export type FormSettings = z.infer<typeof formSettingsSchema>;

export function parseFormSettings(raw: unknown): FormSettings {
  const parsed = formSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : {};
}

export function showViralCtaForForm(kind: FormKind, settings: FormSettings): boolean {
  if (kind === "STUDY") return false;
  return settings.showViralCta !== false;
}

export function isAgentDiscoverable(
  form: { agentSubmitEnabled: boolean; kind: FormKind },
  settings: FormSettings,
): boolean {
  if (form.kind === "STUDY") return false;
  if (settings.agentDiscoverable === false) return false;
  return form.agentSubmitEnabled;
}