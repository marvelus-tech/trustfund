"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { FormReportPayload } from "@/lib/forms/analytics/report";
import { IconArrowDownTray, IconCog } from "./icons";
import { QuestionChartCard } from "./QuestionChartCard";
import {
  ReportFilterBar,
  ReportFindingList,
  ReportMetricsCard,
  ReportResponseDrawer,
  ResponsePreviewText,
  shortFilterTopic,
} from "./report-ui";

type TabId = "summary" | "responses" | "funnel" | "themes";

type FunnelData = {
  formViews: number;
  starts: number;
  completions: number;
  overallCompletionTime: {
    medianMs: number | null;
    p25Ms: number | null;
    p75Ms: number | null;
    sampleCount: number;
  };
  blocks: {
    blockKey: string;
    blockType: string;
    title: string;
    views: number;
    completions: number;
    dropOffRate: number;
  }[];
  blockCompletionTimes: Record<
    string,
    { medianMs: number | null; p25Ms: number | null; p75Ms: number | null; sampleCount: number }
  >;
};

type Theme = {
  id: string;
  label: string;
  count: number;
  quotes: { text: string; submissionId: string; blockKey: string; mediaAssetId?: string; timestampSeconds?: number }[];
};

type WebhookRow = {
  id: string;
  url: string;
  enabled: boolean;
  deliveries: { id: string; status: string; attempts: number; lastError: string | null; createdAt: string }[];
};

type SubmissionRow = {
  id: string;
  status: string;
  source: string;
  startedAt: string;
  completedAt: string | null;
  durationMs: number | null;
  answers: { blockKey: string; title: string; type: string; display: string }[];
};

function formatMs(ms: number | null) {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${Math.round(ms / 1000)}s`;
}

function formatLocal(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function FormResultsReport({
  formId,
  slug,
  focusSubmissionId,
}: {
  formId: string;
  slug: string;
  focusSubmissionId?: string | null;
}) {
  const [tab, setTab] = useState<TabId>("summary");
  const [report, setReport] = useState<FormReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterBlock, setFilterBlock] = useState("");
  const [filterOption, setFilterOption] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [funnel, setFunnel] = useState<FunnelData | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [themeSource, setThemeSource] = useState<string | null>(null);
  const [themesLoading, setThemesLoading] = useState(false);
  const [webhooks, setWebhooks] = useState<WebhookRow[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [newWebhookSecret, setNewWebhookSecret] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const [responses, setResponses] = useState<SubmissionRow[]>([]);
  const [responsesPage, setResponsesPage] = useState(1);
  const [responsesTotal, setResponsesTotal] = useState(0);
  const [responsesLoading, setResponsesLoading] = useState(false);

  const [drawer, setDrawer] = useState<
    | { mode: "drill"; blockKey: string; optionId: string; label: string; questionTitle: string }
    | { mode: "submission"; submissionId: string }
    | null
  >(null);
  const [drawerRows, setDrawerRows] = useState<SubmissionRow[]>([]);
  const [drillTotal, setDrillTotal] = useState(0);

  const showCountsFirst = (report?.metrics.filteredComplete ?? report?.metrics.complete ?? 0) < 10;

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterBlock && filterOption) {
        params.set("filterBlock", filterBlock);
        params.set("filterOption", filterOption);
      }
      const res = await fetch(`/api/forms/${formId}/summary?${params}`);
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
      }
    } finally {
      setLoading(false);
    }
  }, [formId, filterBlock, filterOption]);

  const loadFunnel = useCallback(async () => {
    const res = await fetch(`/api/forms/${formId}/funnel`);
    if (res.ok) {
      const data = await res.json();
      setFunnel(data.funnel);
    }
  }, [formId]);

  const loadWebhooks = useCallback(async () => {
    const res = await fetch(`/api/forms/${formId}/webhooks`);
    if (res.ok) {
      const data = await res.json();
      setWebhooks(data.webhooks);
    }
  }, [formId]);

  const loadResponses = useCallback(
    async (page: number) => {
      setResponsesLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page) });
        if (filterBlock && filterOption) {
          params.set("filterBlock", filterBlock);
          params.set("filterOption", filterOption);
        }
        const res = await fetch(`/api/forms/${formId}/report/submissions?${params}`);
        if (res.ok) {
          const data = await res.json();
          setResponses(data.submissions);
          setResponsesTotal(data.total);
          setResponsesPage(data.page);
        }
      } finally {
        setResponsesLoading(false);
      }
    },
    [formId, filterBlock, filterOption],
  );

  const loadDrawer = useCallback(
    async (next: typeof drawer) => {
      if (!next) {
        setDrawerRows([]);
        return;
      }
      const params = new URLSearchParams({ page: "1" });
      if (filterBlock && filterOption) {
        params.set("filterBlock", filterBlock);
        params.set("filterOption", filterOption);
      }
      if (next.mode === "drill") {
        params.set("drillBlock", next.blockKey);
        params.set("drillOption", next.optionId);
      } else {
        params.set("submissionId", next.submissionId);
      }
      const res = await fetch(`/api/forms/${formId}/report/submissions?${params}`);
      if (res.ok) {
        const data = await res.json();
        setDrawerRows(data.submissions.slice(0, 50));
        if (next.mode === "drill") setDrillTotal(data.total);
      }
    },
    [formId, filterBlock, filterOption],
  );

  useEffect(() => {
    if (report?.filter) {
      setFilterBlock(report.filter.blockKey);
      setFilterOption(report.filter.optionId);
    }
  }, [report?.filter]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  useEffect(() => {
    void loadFunnel();
    void loadWebhooks();
  }, [loadFunnel, loadWebhooks]);

  useEffect(() => {
    if (tab === "responses") void loadResponses(1);
  }, [tab, loadResponses]);

  useEffect(() => {
    void loadDrawer(drawer);
  }, [drawer, loadDrawer]);

  useEffect(() => {
    if (focusSubmissionId) {
      setTab("responses");
      setDrawer({ mode: "submission", submissionId: focusSubmissionId });
    }
  }, [focusSubmissionId]);

  const applyFilter = () => {
    if (!filterBlock || !filterOption) return;
    void loadReport();
    if (tab === "responses") void loadResponses(1);
  };

  const clearFilter = () => {
    setFilterBlock("");
    setFilterOption("");
  };

  useEffect(() => {
    if (!filterBlock && !filterOption) void loadReport();
  }, [filterBlock, filterOption, loadReport]);

  const filterOptionsForBlock = useMemo(() => {
    if (!report) return [];
    return report.filterOptions.find((q) => q.blockKey === filterBlock)?.options ?? [];
  }, [report, filterBlock]);

  const activeChipLabel = useMemo(() => {
    if (!report?.filter) return null;
    const q = report.filterOptions.find((x) => x.blockKey === report.filter!.blockKey);
    const opt = q?.options.find((o) => o.id === report.filter!.optionId);
    if (!opt || !q) return null;
    return `${shortFilterTopic(q.title)}: ${opt.label}`;
  }, [report]);

  const runThemes = async () => {
    setThemesLoading(true);
    try {
      const res = await fetch(`/api/forms/${formId}/insights`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setThemes(data.themes ?? []);
        setThemeSource(data.source ?? null);
      }
    } finally {
      setThemesLoading(false);
    }
  };

  const addWebhook = async () => {
    const url = webhookUrl.trim();
    if (!url) return;
    const res = await fetch(`/api/forms/${formId}/webhooks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewWebhookSecret(data.webhook.signingSecret);
      setWebhookUrl("");
      void loadWebhooks();
    } else {
      alert(data.error ?? "Could not add webhook");
    }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${origin}/f/${slug}`;
  const embedSnippet = `<div data-ntrust-form="${slug}" data-height="640px"></div>\n<script src="${origin}/embed/forms.js" async></script>`;

  const tabs: { id: TabId; label: string; show?: boolean }[] = [
    { id: "summary", label: "Summary" },
    { id: "responses", label: "Responses" },
    { id: "funnel", label: "Funnel" },
    { id: "themes", label: "Themes", show: report?.showThemesTab },
  ];

  const activeSubmission =
    drawer?.mode === "submission"
      ? drawerRows.find((r) => r.id === drawer.submissionId) ?? drawerRows[0]
      : null;

  const jumpToChart = (blockKey: string) => {
    setTab("summary");
    requestAnimationFrame(() => {
      document.getElementById(`chart-${blockKey}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tf-line pb-3">
        <nav className="flex flex-wrap gap-1" aria-label="Report sections">
          {tabs
            .filter((t) => t.show !== false)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium focus-tf ${
                  tab === t.id ? "bg-tf-accent text-white" : "text-tf-ink hover:bg-tf-subtle"
                }`}
              >
                {t.label}
              </button>
            ))}
        </nav>
        <div className="relative flex flex-wrap items-center gap-2">
          <a href={`/api/forms/${formId}/responses?format=csv`} className="tf-btn-secondary inline-flex items-center gap-2 text-sm focus-tf">
            <IconArrowDownTray />
            CSV
          </a>
          <a href={`/api/forms/${formId}/responses?format=json`} className="tf-btn-secondary inline-flex items-center gap-2 text-sm focus-tf">
            <IconArrowDownTray />
            JSON
          </a>
          <Link href={`/forms/${formId}/edit`} className="tf-btn-secondary text-sm focus-tf">
            Builder
          </Link>
          <button
            type="button"
            className="tf-btn-secondary inline-flex items-center gap-2 text-sm focus-tf"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-expanded={settingsOpen}
          >
            <IconCog />
            Settings
          </button>
          {settingsOpen ? (
            <div className="absolute right-0 top-full z-20 mt-2 w-[min(100vw-2rem,24rem)] rounded-xl border border-tf-line bg-tf-surface p-4 shadow-lg">
              <p className="mb-2 text-sm font-medium text-tf-ink">Webhooks</p>
              <div className="mb-3 flex flex-wrap gap-2">
                <input
                  className="min-w-0 flex-1 rounded-[10px] border border-tf-line px-3 py-2 text-sm focus-tf"
                  placeholder="https://example.com/hooks/ntrust"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
                <button type="button" className="tf-btn-secondary text-sm focus-tf" onClick={() => void addWebhook()}>
                  Add
                </button>
              </div>
              {newWebhookSecret ? (
                <p className="mb-3 font-mono text-xs text-tf-muted">Signing secret (once): {newWebhookSecret}</p>
              ) : null}
              <ul className="max-h-40 space-y-2 overflow-y-auto text-xs text-tf-ink-2">
                {webhooks.map((w) => (
                  <li key={w.id} className="rounded-lg border border-tf-line p-2">
                    <p className="truncate font-mono">{w.url}</p>
                    <p className="text-tf-muted">{w.enabled ? "Enabled" : "Disabled"}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="mt-4 w-full tf-btn-secondary text-sm focus-tf"
                onClick={() => setShareOpen((s) => !s)}
              >
                {shareOpen ? "Hide share and embed" : "Share survey link"}
              </button>
              {shareOpen ? (
                <div className="mt-3 space-y-2 text-xs">
                  <input readOnly className="w-full rounded border border-tf-line px-2 py-1 font-mono" value={shareUrl} onFocus={(e) => e.target.select()} />
                  <textarea readOnly className="w-full rounded border border-tf-line px-2 py-1 font-mono" rows={2} value={embedSnippet} onFocus={(e) => e.target.select()} />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {tab === "summary" ? (
        <div className="space-y-6">
          {loading || !report ? (
            <p className="text-sm text-tf-muted">Loading summary…</p>
          ) : (
            <>
              <ReportMetricsCard
                responseCount={report.filter ? report.metrics.filteredComplete : report.metrics.complete}
                totalComplete={report.metrics.complete}
                isFiltered={Boolean(report.filter)}
                completionRate={report.metrics.completionRate}
                medianDurationMs={report.metrics.medianDurationMs}
              />

              <ReportFilterBar
                filterBlock={filterBlock}
                filterOption={filterOption}
                filterOptions={report.filterOptions}
                optionsForBlock={filterOptionsForBlock}
                onBlockChange={(blockKey) => {
                  setFilterBlock(blockKey);
                  setFilterOption("");
                }}
                onOptionChange={setFilterOption}
                onApply={applyFilter}
                onClear={clearFilter}
                activeChipLabel={activeChipLabel}
                activeCount={report.filter ? report.metrics.filteredComplete : null}
              />

              {showCountsFirst && report.metrics.complete > 0 ? (
                <p className="text-sm text-tf-muted">Early results: showing counts because you have fewer than 10 complete responses.</p>
              ) : null}

              {report.findings.length > 0 ? (
                <ReportFindingList findings={report.findings} onJump={jumpToChart} />
              ) : report.metrics.complete > 0 ? (
                <p className="text-sm text-tf-muted">Not enough pattern in the responses yet for automatic findings.</p>
              ) : (
                <p className="text-sm text-tf-muted">No complete responses yet. Share your survey to start collecting answers.</p>
              )}

              <div className="space-y-4">
                {report.questions.map((q) => (
                  <QuestionChartCard
                    key={q.blockKey}
                    id={`chart-${q.blockKey}`}
                    question={q}
                    showCountsFirst={showCountsFirst}
                    isFilterQuestion={report.filter?.blockKey === q.blockKey}
                    onBarClick={(blockKey, optionId, label, questionTitle) =>
                      setDrawer({ mode: "drill", blockKey, optionId, label, questionTitle })
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}

      {tab === "responses" ? (
        <div className="space-y-4">
          {responsesLoading ? <p className="text-sm text-tf-muted">Loading responses…</p> : null}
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
                {responses.map((sub) => {
                  const previewParts = sub.answers.map((a) => a.display).filter(Boolean);
                  return (
                    <tr key={sub.id} className="border-b border-tf-line last:border-0">
                      <td className="px-3 py-2">{formatLocal(sub.startedAt)}</td>
                      <td className="px-3 py-2 capitalize">{sub.status.toLowerCase()}</td>
                      <td className="px-3 py-2 font-mono text-xs">{sub.durationMs ? formatMs(sub.durationMs) : "—"}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          className="max-w-[20rem] truncate text-left text-tf-accent underline-offset-2 hover:underline focus-tf"
                          onClick={() => setDrawer({ mode: "submission", submissionId: sub.id })}
                        >
                          <ResponsePreviewText parts={previewParts} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {responsesTotal > 25 ? (
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                className="tf-btn-secondary text-sm focus-tf"
                disabled={responsesPage <= 1}
                onClick={() => void loadResponses(responsesPage - 1)}
              >
                Previous
              </button>
              <span className="text-tf-muted">
                Page {responsesPage} of {Math.ceil(responsesTotal / 25)}
              </span>
              <button
                type="button"
                className="tf-btn-secondary text-sm focus-tf"
                disabled={responsesPage * 25 >= responsesTotal}
                onClick={() => void loadResponses(responsesPage + 1)}
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "funnel" ? (
        <section className="rounded-xl border border-tf-line bg-tf-surface p-4">
          {funnel ? (
            <div className="space-y-4">
              <p className="text-sm text-tf-muted">
                {funnel.formViews} views · {funnel.starts} starts · {funnel.completions} completions · overall median{" "}
                {formatMs(funnel.overallCompletionTime.medianMs)}
              </p>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-tf-line text-tf-muted">
                    <tr>
                      <th className="px-2 py-2 font-medium">Block</th>
                      <th className="px-2 py-2 font-medium">Views</th>
                      <th className="px-2 py-2 font-medium">Completions</th>
                      <th className="px-2 py-2 font-medium">Drop-off</th>
                      <th className="px-2 py-2 font-medium">Median time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funnel.blocks.map((row) => (
                      <tr key={row.blockKey} className="border-b border-tf-line last:border-0">
                        <td className="px-2 py-2">{row.title}</td>
                        <td className="px-2 py-2 font-mono text-xs">{row.views}</td>
                        <td className="px-2 py-2 font-mono text-xs">{row.completions}</td>
                        <td className="px-2 py-2 font-mono text-xs">
                          {row.views ? `${Math.round(row.dropOffRate * 100)}%` : "—"}
                        </td>
                        <td className="px-2 py-2 font-mono text-xs">
                          {formatMs(funnel.blockCompletionTimes[row.blockKey]?.medianMs ?? null)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="text-sm text-tf-muted">Loading funnel…</p>
          )}
        </section>
      ) : null}

      {tab === "themes" && report?.showThemesTab ? (
        <section className="rounded-xl border border-tf-line bg-tf-surface p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-medium text-tf-ink">Theme clustering</h2>
            <button type="button" className="tf-btn-primary text-sm focus-tf" disabled={themesLoading} onClick={() => void runThemes()}>
              {themesLoading ? "Clustering…" : "Run clustering"}
            </button>
          </div>
          {themeSource === "fallback" ? (
            <p className="mb-3 text-xs text-tf-muted">Keyword grouping (configure an AI key for richer themes).</p>
          ) : null}
          <ul className="space-y-4">
            {themes.map((theme) => (
              <li key={theme.id} className="border-b border-tf-line pb-4 last:border-0">
                <p className="font-medium text-tf-ink">
                  {theme.label} <span className="font-mono text-xs text-tf-muted">({theme.count})</span>
                </p>
                <ul className="mt-2 space-y-2">
                  {theme.quotes.map((q, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className="block w-full rounded-lg border border-tf-line bg-tf-paper px-3 py-2 text-left text-sm text-tf-ink-2 hover:bg-tf-band focus-tf"
                        onClick={() => {
                          setTab("responses");
                          setDrawer({ mode: "submission", submissionId: q.submissionId });
                        }}
                      >
                        {q.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ReportResponseDrawer
        open={drawer != null}
        onClose={() => setDrawer(null)}
        mode={drawer?.mode ?? "submission"}
        drillQuestionTitle={drawer?.mode === "drill" ? drawer.questionTitle : undefined}
        drillOptionLabel={drawer?.mode === "drill" ? drawer.label : undefined}
        drillCount={drawer?.mode === "drill" ? drillTotal : undefined}
        rows={drawerRows}
        activeSubmission={activeSubmission}
        formatLocal={formatLocal}
        formatMs={formatMs}
        formId={formId}
        onOpenSubmission={(id) => setDrawer({ mode: "submission", submissionId: id })}
      />
    </div>
  );
}