import type { FormBlock, FormDraftSchema } from "../schema";
import { answerMatchesFilter } from "./answer-labels";

export type ReportFilter = { blockKey: string; optionId: string } | null;

export type ChoiceBarRow = {
  optionId: string;
  label: string;
  count: number;
  percent: number;
};

export type QuestionSummary =
  | {
      kind: "choice";
      blockKey: string;
      blockType: string;
      title: string;
      answeredCount: number;
      totalRespondents: number;
      multiSelectNote?: string;
      bars: ChoiceBarRow[];
    }
  | {
      kind: "scale";
      blockKey: string;
      blockType: string;
      title: string;
      answeredCount: number;
      totalRespondents: number;
      average: number | null;
      median: number | null;
      npsScore: number | null;
      bars: ChoiceBarRow[];
    };

type AnswerRow = {
  submissionId: string;
  blockKey: string;
  value: unknown;
};

const CHOICE_TYPES = new Set(["single_choice", "multiple_choice", "yes_no"]);
const SCALE_TYPES = new Set(["opinion_scale", "nps", "csat", "rating"]);

function isChartBlock(block: FormBlock): boolean {
  return CHOICE_TYPES.has(block.type) || SCALE_TYPES.has(block.type);
}

function median(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function percent(count: number, base: number): number {
  if (base <= 0) return 0;
  return Math.round((count / base) * 100);
}

function yesNoOptions(): { id: string; label: string }[] {
  return [
    { id: "yes", label: "Yes" },
    { id: "no", label: "No" },
  ];
}

function scaleOptionIds(block: FormBlock): { id: string; label: string }[] {
  if (block.type === "nps") {
    return Array.from({ length: 11 }, (_, i) => ({ id: String(i), label: String(i) }));
  }
  if (block.type === "csat") {
    return Array.from({ length: 5 }, (_, i) => ({ id: String(i + 1), label: String(i + 1) }));
  }
  if (block.type === "rating") {
    const max = block.max ?? 5;
    return Array.from({ length: max }, (_, i) => ({ id: String(i + 1), label: String(i + 1) }));
  }
  if (block.type === "opinion_scale") {
    const min = block.min ?? 1;
    const max = block.max ?? 5;
    const out: { id: string; label: string }[] = [];
    for (let n = min; n <= max; n++) out.push({ id: String(n), label: String(n) });
    return out;
  }
  return [];
}

export function submissionIdsPassingFilter(
  answers: AnswerRow[],
  schema: FormDraftSchema,
  filter: ReportFilter,
): Set<string> | null {
  if (!filter) return null;
  const block = schema.blocks.find((b) => b.key === filter.blockKey);
  if (!block) return new Set();

  const ids = new Set<string>();
  for (const row of answers) {
    if (row.blockKey !== filter.blockKey) continue;
    if (answerMatchesFilter(block, row.value, filter.optionId)) {
      ids.add(row.submissionId);
    }
  }
  return ids;
}

export function aggregateQuestionSummaries(
  schema: FormDraftSchema,
  answers: AnswerRow[],
  completeSubmissionIds: Set<string>,
  filter: ReportFilter,
): QuestionSummary[] {
  const filterIds = submissionIdsPassingFilter(answers, schema, filter);
  const scopedIds =
    filterIds === null
      ? completeSubmissionIds
      : new Set([...completeSubmissionIds].filter((id) => filterIds.has(id)));

  const totalRespondents = scopedIds.size;
  const scopedAnswers = answers.filter((a) => scopedIds.has(a.submissionId));

  const summaries: QuestionSummary[] = [];

  for (const block of schema.blocks) {
    if (!isChartBlock(block)) continue;

    const rows = scopedAnswers.filter((a) => a.blockKey === block.key);
    const answeredSubmissionIds = new Set(rows.map((r) => r.submissionId));
    const answeredCount = answeredSubmissionIds.size;

    if (block.type === "yes_no" || block.type === "single_choice" || block.type === "multiple_choice") {
      const options =
        block.type === "yes_no"
          ? yesNoOptions()
          : block.options.map((o: { id: string; label: string }) => ({ id: o.id, label: o.label }));

      const counts = new Map<string, number>();
      for (const opt of options) counts.set(opt.id, 0);

      if (block.type === "multiple_choice") {
        for (const row of rows) {
          const arr = Array.isArray(row.value) ? row.value.map(String) : [];
          const seen = new Set<string>();
          for (const id of arr) {
            if (seen.has(id)) continue;
            seen.add(id);
            counts.set(id, (counts.get(id) ?? 0) + 1);
          }
        }
      } else {
        for (const row of rows) {
          const id = String(row.value ?? "");
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
      }

      const bars: ChoiceBarRow[] = options.map((opt) => {
        const count = counts.get(opt.id) ?? 0;
        return {
          optionId: opt.id,
          label: opt.label,
          count,
          percent: percent(count, answeredCount || totalRespondents),
        };
      });

      summaries.push({
        kind: "choice",
        blockKey: block.key,
        blockType: block.type,
        title: block.title,
        answeredCount,
        totalRespondents,
        ...(block.type === "multiple_choice"
          ? { multiSelectNote: "Respondents could pick more than one option." }
          : {}),
        bars,
      });
      continue;
    }

    if (SCALE_TYPES.has(block.type)) {
      const nums: number[] = [];
      for (const row of rows) {
        const n = typeof row.value === "number" ? row.value : Number(row.value);
        if (!Number.isNaN(n)) nums.push(n);
      }

      const options = scaleOptionIds(block);
      const counts = new Map<string, number>();
      for (const opt of options) counts.set(opt.id, 0);
      for (const n of nums) {
        const id = String(n);
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }

      const bars: ChoiceBarRow[] = options.map((opt) => {
        const count = counts.get(opt.id) ?? 0;
        return {
          optionId: opt.id,
          label: opt.label,
          count,
          percent: percent(count, answeredCount || totalRespondents),
        };
      });

      let npsScore: number | null = null;
      if (block.type === "nps" && nums.length > 0) {
        const promoters = nums.filter((n) => n >= 9).length;
        const detractors = nums.filter((n) => n <= 6).length;
        npsScore = Math.round(((promoters - detractors) / nums.length) * 100);
      }

      summaries.push({
        kind: "scale",
        blockKey: block.key,
        blockType: block.type,
        title: block.title,
        answeredCount,
        totalRespondents,
        average: nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10 : null,
        median: median(nums),
        npsScore,
        bars,
      });
    }
  }

  return summaries;
}

export function filterableQuestions(schema: FormDraftSchema): { blockKey: string; title: string; options: { id: string; label: string }[] }[] {
  const out: { blockKey: string; title: string; options: { id: string; label: string }[] }[] = [];
  for (const block of schema.blocks) {
    if (block.type === "single_choice" || block.type === "multiple_choice") {
      out.push({
        blockKey: block.key,
        title: block.title,
        options: block.options.map((o) => ({ id: o.id, label: o.label })),
      });
    } else if (block.type === "yes_no") {
      out.push({ blockKey: block.key, title: block.title, options: yesNoOptions() });
    }
  }
  return out;
}