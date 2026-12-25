import type { FormSubmission, FormAnswer, FormMediaAsset } from "@prisma/client";

import { parseFormDraft } from "./schema";

type SubmissionExport = FormSubmission & {
  answers: FormAnswer[];
  media: FormMediaAsset[];
};

export function buildJsonExport(
  snapshot: unknown,
  submissions: SubmissionExport[],
  statusFilter?: string,
) {
  const schema = parseFormDraft(snapshot);
  const filtered =
    statusFilter === "complete"
      ? submissions.filter((s) => s.status === "COMPLETE")
      : statusFilter === "partial"
        ? submissions.filter((s) => s.status === "PARTIAL")
        : submissions;

  return {
    form: {
      schemaVersion: schema.schemaVersion,
      blocks: schema.blocks.map((b) => ({ key: b.key, type: b.type, title: b.title })),
    },
    exportedAt: new Date().toISOString(),
    submissions: filtered.map((sub) => ({
      id: sub.id,
      status: sub.status,
      source: sub.source,
      startedAt: sub.startedAt.toISOString(),
      completedAt: sub.completedAt?.toISOString() ?? null,
      durationMs: sub.durationMs,
      walletProof: sub.walletProof,
      answers: Object.fromEntries(
        sub.answers.map((a) => [
          a.blockKey,
          {
            blockType: a.blockType,
            value: a.value,
            text: a.textValue,
            answeredAt: a.answeredAt.toISOString(),
          },
        ]),
      ),
      media: sub.media.map((m) => ({
        id: m.id,
        blockKey: m.blockKey,
        kind: m.kind,
        transcript: m.transcript,
        transcriptState: m.transcriptState,
        durationSeconds: m.durationSeconds,
      })),
    })),
  };
}