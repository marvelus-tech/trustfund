"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { QuestionChartCard } from "@/components/forms/results/QuestionChartCard";
import {
  ReportFilterBar,
  ReportFindingList,
  ReportMetricsCard,
  ReportResponseDrawer,
  ResponsePreviewText,
} from "@/components/forms/results/report-ui";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import {
  DEMO_COMPLETE,
  DEMO_COMPLETION_RATE,
  DEMO_FILTERED,
  DEMO_FORM_TITLE,
  DEMO_MEDIAN_MS,
  buildDemoSubmissions,
  demoDrillRows,
  demoFindings,
  demoQuestions,
} from "@/lib/forms/demo/report-demo-fixtures";

const PAGE_SIZE = 25;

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
  const tab = view === "responses" ? "responses" : "summary";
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
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-tf-text">{DEMO_FORM_TITLE}</h1>
        </header>

        <div className="mb-6 flex flex-wrap gap-1" aria-label="Report sections">
          {(["Summary", "Responses", "Funnel"] as const).map((label) => {
            const active = (label === "Summary" && tab === "summary") || (label === "Responses" && tab === "responses");
            return (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-tf-accent text-white" : "text-tf-ink"}`}
              >
                {label}
              </span>
            );
          })}
        </div>

        {tab === "summary" ? (
          <div className="space-y-6">
            <ReportMetricsCard
              responseCount={DEMO_FILTERED}
              totalComplete={DEMO_COMPLETE}
              isFiltered
              completionRate={DEMO_COMPLETION_RATE}
              medianDurationMs={DEMO_MEDIAN_MS}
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
            <p className="text-sm text-tf-muted">
              {DEMO_COMPLETE} complete responses
            </p>
            <div className="overflow-x-auto rounded-xl border border-tf-line">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-tf-line bg-tf-subtle text-tf-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">Started</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Duration</th>
                    <th className="px-3 py-2 font-medium">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {pageSubmissions.map((sub) => (
                    <tr key={sub.id} className="border-b border-tf-line last:border-0">
                      <td className="px-3 py-2">{formatLocal(sub.startedAt)}</td>
                      <td className="px-3 py-2 capitalize">{sub.status}</td>
                      <td className="px-3 py-2 tabular-nums text-xs text-tf-muted">{formatMs(sub.durationMs)}</td>
                      <td className="px-3 py-2">
                        <button type="button" className="text-left focus-tf">
                          <ResponsePreviewText parts={sub.answers.map((a) => a.display)} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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