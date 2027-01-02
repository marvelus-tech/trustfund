"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { QuestionChartCard } from "@/components/forms/results/QuestionChartCard";
import { ReportBanner } from "@/components/forms/results/ReportBanner";
import { ReportFunnelChart } from "@/components/forms/results/ReportFunnelChart";
import { ReportKpiGrid } from "@/components/forms/results/ReportKpiGrid";
import { ReportSectionHeader } from "@/components/forms/results/ReportSectionHeader";
import { ReportTabNav } from "@/components/forms/results/ReportTabNav";
import {
  ReportFilterBar,
  ReportFindingList,
  ReportResponseDrawer,
  ReportResponsesTable,
} from "@/components/forms/results/report-ui";
import { REPORT_CARD, REPORT_WORKSPACE } from "@/components/forms/results/report-styles";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import {
  DEMO_COMPLETE,
  DEMO_COMPLETION_RATE,
  DEMO_DATE_RANGE,
  DEMO_DURATION_BUCKETS,
  DEMO_FILTERED,
  DEMO_FORM_TITLE,
  DEMO_MEDIAN_MS,
  DEMO_PARTIAL,
  DEMO_SPARKLINE,
  buildDemoSubmissions,
  demoDrillRows,
  demoFindings,
  demoFunnel,
  demoQuestions,
} from "@/lib/forms/demo/report-demo-fixtures";

const PAGE_SIZE = 25;
type DemoTab = "summary" | "responses" | "funnel";

export default function FormResultsReportDemoPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-tf-muted">Loading demo…</p>}>
      <DemoInner />
    </Suspense>
  );
}

function DemoInner() {
  const params = useSearchParams();
  const view = params.get("view") ?? "summary";
  const tab: DemoTab =
    view === "responses" ? "responses" : view === "funnel" ? "funnel" : "summary";
  const forceDrawer = view === "drawer";

  const allSubmissions = useMemo(() => buildDemoSubmissions(), []);
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(forceDrawer);
  const [drawerMode, setDrawerMode] = useState<"drill" | "submission">("drill");

  const filterBlock = "chains";
  const filterOption = "sol";
  const filteredLabel = "Solana";

  const pageSubmissions = allSubmissions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(allSubmissions.length / PAGE_SIZE);

  const formatLocal = (iso: string) =>
    new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

  const formatMs = (ms: number | null) => {
    if (ms == null) return "—";
    return `${Math.round(ms / 1000)}s`;
  };

  return (
    <RoutePageShell>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <div className={`${REPORT_WORKSPACE} space-y-6`}>
          <ReportBanner
            title={DEMO_FORM_TITLE}
            dateRange={DEMO_DATE_RANGE}
            responseCount={DEMO_FILTERED}
            totalComplete={DEMO_COMPLETE}
            isFiltered
            live
          />

          <DemoTabLinks active={tab} />

          {tab === "summary" ? (
            <div className="space-y-6">
              <ReportSectionHeader title="Overview" meta="From complete responses" />
              <ReportKpiGrid
                responseCount={DEMO_FILTERED}
                totalComplete={DEMO_COMPLETE}
                isFiltered
                completionRate={DEMO_COMPLETION_RATE}
                complete={DEMO_COMPLETE}
                partial={DEMO_PARTIAL}
                medianDurationMs={DEMO_MEDIAN_MS}
                sparkline={DEMO_SPARKLINE}
                durationBuckets={DEMO_DURATION_BUCKETS}
              />

              <ReportFilterBar
                filterBlock={filterBlock}
                filterOption={filterOption}
                filterOptions={[{ blockKey: "chains", title: "Which chains do you use most?" }]}
                optionsForBlock={[
                  { id: "sol", label: "Solana" },
                  { id: "eth", label: "Ethereum" },
                  { id: "base", label: "Base" },
                ]}
                onBlockChange={() => {}}
                onOptionChange={() => {}}
                onApply={() => {}}
                onClear={() => {}}
                activeChipLabel={`Chains: ${filteredLabel}`}
                activeCount={DEMO_FILTERED}
              />

              <ReportFindingList findings={demoFindings} onJump={() => {}} />

              <div className="space-y-4">
                {demoQuestions.map((q) => (
                  <QuestionChartCard
                    key={q.blockKey}
                    question={q}
                    showCountsFirst={false}
                    isFilterQuestion={q.blockKey === "chains"}
                    onBarClick={() => {
                      setDrawerMode("drill");
                      setDrawerOpen(true);
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {tab === "responses" ? (
            <div className="space-y-4">
              <ReportSectionHeader title="Responses" meta="Newest first" />
              <p className="text-sm text-tf-muted">{DEMO_COMPLETE} complete responses</p>
              <ReportResponsesTable
                rows={pageSubmissions.map((sub) => ({
                  id: sub.id,
                  status: sub.status,
                  startedAt: sub.startedAt,
                  durationMs: sub.durationMs,
                  previewParts: sub.answers.map((a) => a.display),
                }))}
                formatLocal={formatLocal}
                formatMs={formatMs}
                onRowOpen={() => {
                  setDrawerMode("submission");
                  setDrawerOpen(true);
                }}
              />
              {totalPages > 1 ? (
                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    className="tf-btn-secondary text-sm focus-tf"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <span className="text-tf-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="tf-btn-secondary text-sm focus-tf"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "funnel" ? (
            <section className={`${REPORT_CARD} p-4 sm:p-5`}>
              <ReportSectionHeader title="Completion funnel" meta="Per survey step" />
              <p className="mb-6 text-sm text-tf-muted">
                {demoFunnel.formViews} views, {demoFunnel.starts} starts, {demoFunnel.completions} completions.
              </p>
              <ReportFunnelChart
                blocks={demoFunnel.blocks}
                blockCompletionTimes={demoFunnel.blockCompletionTimes}
                formatMs={formatMs}
              />
            </section>
          ) : null}
        </div>
      </div>

      <ReportResponseDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode={drawerMode}
        drillQuestionTitle="Which chains do you use most?"
        drillOptionLabel="Solana"
        drillCount={DEMO_FILTERED}
        rows={demoDrillRows()}
        formatLocal={formatLocal}
        formatMs={formatMs}
        onOpenSubmission={() => {
          setDrawerMode("submission");
        }}
      />
    </RoutePageShell>
  );
}

function DemoTabLinks({ active }: { active: DemoTab }) {
  const router = useRouter();
  const tabs: { id: DemoTab; label: string }[] = [
    { id: "summary", label: "Summary" },
    { id: "responses", label: "Responses" },
    { id: "funnel", label: "Funnel" },
  ];
  return (
    <ReportTabNav
      tabs={tabs}
      active={active}
      onChange={(id) => {
        const href = id === "summary" ? "/demo/form-results-report" : `/demo/form-results-report?view=${id}`;
        router.push(href);
      }}
    />
  );
}