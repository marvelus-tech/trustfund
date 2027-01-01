import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  aggregateQuestionSummaries,
  submissionIdsPassingFilter,
  type AnswerRow,
} from "../src/lib/forms/analytics/aggregate.ts";
import { barFillClassName, barFillWidthPercent } from "../src/lib/forms/analytics/bar-chart-ui.ts";
import { buildCompletionSparkline, buildDurationBuckets } from "../src/lib/forms/analytics/report-series.ts";
import { buildKeyFindings } from "../src/lib/forms/analytics/findings.ts";
import { answerMatchesFilter, formatAnswerForDisplay } from "../src/lib/forms/analytics/answer-labels.ts";
import { formDraftSchema } from "../src/lib/forms/schema.ts";

const schema = formDraftSchema.parse({
  schemaVersion: 1,
  layout: "FOCUSED_FLOW",
  blocks: [
    { key: "w", type: "welcome", title: "Welcome" },
    {
      key: "chain",
      type: "multiple_choice",
      title: "Which chains?",
      required: true,
      options: [
        { id: "sol", label: "Solana" },
        { id: "eth", label: "Ethereum" },
      ],
    },
    {
      key: "outlook",
      type: "single_choice",
      title: "2027 outlook",
      required: true,
      options: [
        { id: "bull", label: "Bullish" },
        { id: "bear", label: "Bearish" },
        { id: "flat", label: "Sideways" },
      ],
    },
    { key: "nps", type: "nps", title: "Recommend nTrust", required: true },
    { key: "t", type: "thank_you", title: "Thanks" },
  ],
  logic: [],
});

function rows(): AnswerRow[] {
  return [
    { submissionId: "s1", blockKey: "chain", value: ["sol", "eth"] },
    { submissionId: "s1", blockKey: "outlook", value: "bull" },
    { submissionId: "s1", blockKey: "nps", value: 9 },
    { submissionId: "s2", blockKey: "chain", value: ["sol"] },
    { submissionId: "s2", blockKey: "outlook", value: "bull" },
    { submissionId: "s2", blockKey: "nps", value: 7 },
    { submissionId: "s3", blockKey: "chain", value: ["eth"] },
    { submissionId: "s3", blockKey: "outlook", value: "bear" },
    { submissionId: "s3", blockKey: "nps", value: 4 },
  ];
}

describe("form report aggregation", () => {
  it("aggregates choice and scale questions from completed submissions", () => {
    const complete = new Set(["s1", "s2", "s3"]);
    const summaries = aggregateQuestionSummaries(schema, rows(), complete, null);
    const outlook = summaries.find((s) => s.blockKey === "outlook");
    assert.ok(outlook && outlook.kind === "choice");
    const bull = outlook.bars.find((b) => b.optionId === "bull");
    assert.equal(bull?.count, 2);
    assert.equal(bull?.percent, 67);

    const eth = outlook.bars.find((b) => b.optionId === "bear");
    assert.equal(eth?.percent, 33);

    const chain = summaries.find((s) => s.blockKey === "chain");
    assert.ok(chain && chain.kind === "choice");
    assert.ok(chain.multiSelectNote);

    const nps = summaries.find((s) => s.blockKey === "nps");
    assert.ok(nps && nps.kind === "scale");
    assert.equal(nps.npsScore, 0);
  });

  it("filters submissions by a single answer", () => {
    const filterIds = submissionIdsPassingFilter(rows(), schema, { blockKey: "chain", optionId: "sol" });
    assert.ok(filterIds);
    assert.deepEqual([...filterIds].sort(), ["s1", "s2"]);

    const complete = new Set(["s1", "s2", "s3"]);
    const filtered = aggregateQuestionSummaries(schema, rows(), complete, {
      blockKey: "chain",
      optionId: "sol",
    });
    const outlook = filtered.find((s) => s.blockKey === "outlook");
    assert.ok(outlook && outlook.kind === "choice");
    assert.equal(outlook.totalRespondents, 2);
    const bear = outlook.bars.find((b) => b.optionId === "bear");
    assert.equal(bear?.count, 0);
  });

  it("formats human-readable answers", () => {
    const block = schema.blocks.find((b) => b.key === "chain")!;
    assert.equal(formatAnswerForDisplay(block, ["sol", "eth"]), "Solana, Ethereum");
    assert.ok(answerMatchesFilter(block, ["sol"], "sol"));
    assert.equal(answerMatchesFilter(block, ["eth"], "sol"), false);
  });

  it("builds deterministic key findings", () => {
    const complete = new Set(["s1", "s2", "s3"]);
    const summaries = aggregateQuestionSummaries(schema, rows(), complete, null);
    const findings = buildKeyFindings(summaries, 3, 1, [
      { blockKey: "outlook", title: "2027 outlook", dropOffRate: 0.4, views: 10 },
    ]);
    assert.ok(findings.length >= 2);
    assert.ok(findings.some((f) => f.headline.toLowerCase().includes("bullish") || f.headline.includes("Bullish")));
    assert.ok(findings.some((f) => f.kind === "drop_off"));
  });

  it("skips findings for the filter question when a filter is active", () => {
    const complete = new Set(["s1", "s2", "s3"]);
    const summaries = aggregateQuestionSummaries(schema, rows(), complete, {
      blockKey: "chain",
      optionId: "sol",
    });
    const findings = buildKeyFindings(summaries, 2, 1, [], {
      filterActive: true,
      filterBlockKey: "chain",
    });
    assert.ok(!findings.some((f) => f.blockKey === "chain"));
    assert.ok(findings.some((f) => f.blockKey === "outlook"));
  });

  it("sizes every bar fill from percent (minimum visible width)", () => {
    assert.equal(barFillWidthPercent(0), 0);
    assert.equal(barFillWidthPercent(56), 56);
    assert.equal(barFillWidthPercent(1), 2);
    assert.equal(barFillWidthPercent(100), 100);
  });

  it("uses solid muted bar class for non-leading options", () => {
    assert.match(barFillClassName(false, true), /accent-bar-muted/);
    assert.match(barFillClassName(true, true), /accent$/);
    assert.equal(barFillClassName(false, false), "bg-transparent");
  });

  it("formats drop-off findings with percent emphasis and drop off headline", () => {
    const complete = new Set(["s1", "s2", "s3"]);
    const summaries = aggregateQuestionSummaries(schema, rows(), complete, null);
    const findings = buildKeyFindings(summaries, 3, 1, [
      {
        blockKey: "paid",
        title: "Would you join paid user testing?",
        dropOffRate: 0.41,
        views: 12,
      },
    ]);
    const drop = findings.find((f) => f.kind === "drop_off");
    assert.ok(drop);
    assert.equal(drop.emphasis, "41%");
    assert.match(drop.headline, /Drop off at the paid testing question/);
  });

  it("builds sparkline and duration buckets", () => {
    const now = new Date("2027-01-14T12:00:00Z");
    const days = buildCompletionSparkline(
      [new Date("2027-01-13T10:00:00Z"), new Date("2027-01-14T09:00:00Z")],
      14,
      now,
    );
    assert.equal(days.length, 14);
    assert.equal(days.at(-1), 1);
    assert.equal(days.at(-2), 1);
    assert.deepEqual(buildDurationBuckets([5_000, 20_000, 90_000]), [1, 1, 1]);
  });
});