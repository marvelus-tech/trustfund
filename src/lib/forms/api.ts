import type { Form, FormLayout, FormStatus } from "@prisma/client";

import { parseFormDraft, type FormDraftSchema } from "./schema";

export function formToJson(form: Form & { publishedVersion?: { id: string; versionNumber: number } | null }) {
  return {
    id: form.id,
    title: form.title,
    slug: form.slug,
    kind: form.kind,
    status: form.status,
    layout: form.layout,
    draftRevision: form.draftRevision,
    draftSchema: form.draftSchema,
    settings: form.settings,
    agentSubmitEnabled: form.agentSubmitEnabled,
    humanOnly: form.humanOnly,
    surveyTier: form.surveyTier,
    responseCapReachedAt: form.responseCapReachedAt?.toISOString() ?? null,
    publishedVersionId: form.publishedVersionId,
    publishedVersionNumber: form.publishedVersion?.versionNumber ?? null,
    updatedAt: form.updatedAt.toISOString(),
    createdAt: form.createdAt.toISOString(),
  };
}

export function draftSchemaFromForm(form: Pick<Form, "draftSchema" | "layout">): FormDraftSchema {
  const parsed = parseFormDraft(form.draftSchema);
  if (parsed.layout !== form.layout) {
    return { ...parsed, layout: form.layout as FormDraftSchema["layout"] };
  }
  return parsed;
}

export function mergeLayoutOnDraft(draft: FormDraftSchema, layout: FormLayout): FormDraftSchema {
  return { ...draft, layout: layout as FormDraftSchema["layout"] };
}

export function isFormPubliclyRunnable(status: FormStatus): boolean {
  return status === "PUBLISHED";
}