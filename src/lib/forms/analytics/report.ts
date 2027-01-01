import { prisma } from "@/lib/db";
import { computeFormFunnel } from "@/lib/forms/analytics/funnel";
import { blockAcceptsThemeClustering } from "@/lib/forms/insights/theme-inputs";
import { parseFormDraft } from "@/lib/forms/schema";

import { answerMatchesFilter } from "./answer-labels";
import {
  aggregateQuestionSummaries,
  filterableQuestions,
  type QuestionSummary,
  type ReportFilter,
} from "./aggregate";
import { buildKeyFindings, type KeyFinding } from "./findings";
import { buildCompletionSparkline, buildDurationBuckets } from "./report-series";

export type FormReportPayload = {
  formTitle: string;
  published: boolean;
  metrics: {
    complete: number;
    partial: number;
    total: number;
    completionRate: number;
    filteredComplete: number;
    medianDurationMs: number | null;
    dateRange: { earliest: string | null; latest: string | null };
  };
  filter: ReportFilter;
  filterOptions: ReturnType<typeof filterableQuestions>;
  findings: KeyFinding[];
  questions: QuestionSummary[];
  showThemesTab: boolean;
  series: {
    completionSparkline: number[];
    durationBuckets: [number, number, number];
  };
};

function parseFilter(
  blockKey: string | null,
  optionId: string | null,
): ReportFilter {
  if (!blockKey || !optionId) return null;
  return { blockKey, optionId };
}

function medianDuration(durations: number[]): number | null {
  const nums = durations.filter((n) => n > 0);
  if (!nums.length) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : Math.round((sorted[mid - 1]! + sorted[mid]!) / 2);
}

export async function loadFormReport(
  formId: string,
  filterParams?: { blockKey?: string | null; optionId?: string | null },
): Promise<FormReportPayload | { error: string }> {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    include: { publishedVersion: true },
  });
  if (!form) return { error: "not_found" };
  if (!form.publishedVersion) {
    return {
      formTitle: form.title,
      published: false,
      metrics: {
        complete: 0,
        partial: 0,
        total: 0,
        completionRate: 0,
        filteredComplete: 0,
        medianDurationMs: null,
        dateRange: { earliest: null, latest: null },
      },
      filter: null,
      filterOptions: [],
      findings: [],
      questions: [],
      showThemesTab: false,
      series: { completionSparkline: [], durationBuckets: [0, 0, 0] },
    };
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const filter = parseFilter(filterParams?.blockKey ?? null, filterParams?.optionId ?? null);

  const statusCounts = await prisma.formSubmission.groupBy({
    by: ["status"],
    where: { formId },
    _count: { _all: true },
  });
  let complete = 0;
  let partial = 0;
  let total = 0;
  for (const row of statusCounts) {
    total += row._count._all;
    if (row.status === "COMPLETE") complete = row._count._all;
    if (row.status === "PARTIAL") partial = row._count._all;
  }

  const completeRows = await prisma.formSubmission.findMany({
    where: { formId, status: "COMPLETE" },
    select: { id: true, durationMs: true, completedAt: true, startedAt: true },
  });
  const completeIds = new Set(completeRows.map((r) => r.id));

  const chartKeys = schema.blocks
    .filter((b) =>
      ["single_choice", "multiple_choice", "yes_no", "opinion_scale", "nps", "csat", "rating"].includes(b.type),
    )
    .map((b) => b.key);

  const filterKeys = filter ? [filter.blockKey, ...chartKeys] : chartKeys;

  const answerRows = await prisma.formAnswer.findMany({
    where: {
      submission: { formId, status: "COMPLETE" },
      blockKey: { in: [...new Set(filterKeys)] },
    },
    select: { submissionId: true, blockKey: true, value: true },
  });

  const answers = answerRows.map((a) => ({
    submissionId: a.submissionId,
    blockKey: a.blockKey,
    value: a.value as unknown,
  }));

  const questions = aggregateQuestionSummaries(schema, answers, completeIds, filter);
  const filteredComplete = filter
    ? new Set(
        answers
          .filter((a) => {
            if (a.blockKey !== filter.blockKey) return false;
            const block = schema.blocks.find((b) => b.key === filter.blockKey);
            if (!block) return false;
            return answerMatchesFilter(block, a.value, filter.optionId);
          })
          .map((a) => a.submissionId),
      ).size
    : complete;

  const durations = completeRows.map((r) => r.durationMs ?? 0);
  const dates = completeRows
    .map((r) => r.completedAt ?? r.startedAt)
    .filter(Boolean)
    .sort((a, b) => a.getTime() - b.getTime());

  const events = await prisma.formEvent.findMany({ where: { formId } });
  const submissionsForFunnel = await prisma.formSubmission.findMany({
    where: { formId },
    include: { answers: { select: { blockKey: true, answeredAt: true } } },
  });
  const funnel = computeFormFunnel(schema, events, submissionsForFunnel);
  const funnelHints = funnel.blocks.map((b) => ({
    blockKey: b.blockKey,
    title: b.title,
    dropOffRate: b.dropOffRate,
    views: b.views,
  }));

  const findings = buildKeyFindings(
    questions,
    filter ? filteredComplete : complete,
    total ? complete / total : 0,
    funnelHints,
    { filterActive: Boolean(filter), filterBlockKey: filter?.blockKey },
  );

  const hasLongText = schema.blocks.some(blockAcceptsThemeClustering);
  const transcriptCount = await prisma.formMediaAsset.count({
    where: {
      submission: { formId, status: "COMPLETE" },
      transcript: { not: null },
    },
  });

  const completionSparkline = buildCompletionSparkline(
    completeRows.map((r) => r.completedAt ?? r.startedAt),
  );
  const durationBuckets = buildDurationBuckets(durations);

  return {
    formTitle: form.title,
    published: true,
    metrics: {
      complete,
      partial,
      total: total || complete + partial,
      completionRate: total ? complete / total : 0,
      filteredComplete,
      medianDurationMs: medianDuration(durations),
      dateRange: {
        earliest: dates[0]?.toISOString() ?? null,
        latest: dates[dates.length - 1]?.toISOString() ?? null,
      },
    },
    filter,
    filterOptions: filterableQuestions(schema),
    findings,
    questions,
    showThemesTab: hasLongText || transcriptCount > 0,
    series: { completionSparkline, durationBuckets },
  };
}