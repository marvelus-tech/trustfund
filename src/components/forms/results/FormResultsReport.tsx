"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { FormReportPayload } from "@/lib/forms/analytics/report";
import type { KeyFinding } from "@/lib/forms/analytics/findings";

import { IconArrowDownTray, IconCog, IconXMark } from "./icons";
import { QuestionChartCard } from "./QuestionChartCard";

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

function FindingCard({
  finding,
  onJump,
}: {
  finding: KeyFinding;
  onJump: (blockKey: string) => void;
}) {
  const inner = (
    <p className="text-sm leading-relaxed text-tf-ink">{finding.text}</p>
  );
  if (!finding.blockKey) return <li className="rounded-lg border border-tf-line bg-tf-paper px-4 py-3">{inner}</li>;
  return (
    <li>
      <button
        type="button"
        className="w-full rounded-lg border border-tf-line bg-tf-paper px-4 py-3 text-left transition hover:border-tf-accent/40 hover:bg-tf-accent-soft focus-tf"
        onClick={() => onJump(finding.blockKey)}
      >
        {inner}
      </button>
    </li>
  );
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
    | { mode: "drill"; blockKey: string; optionId: string; label: string }
    | { mode: "submission"; submissionId: string }
    | null
  >(null);
  const [drawerRows, setDrawerRows] = useState<SubmissionRow[]>([]);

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
      }
    },
    [formId, filterBlock, filterOption],
  );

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

      {report?.filter ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-tf-accent/30 bg-tf-accent-soft px-3 py-2 text-sm">
          <span>
            Filter active · {report.metrics.filteredComplete} complete responses match
          </span>
          <button type="button" className="tf-btn-secondary text-xs focus-tf" onClick={clearFilter}>
            Clear filter
          </button>
        </div>
      ) : null}

      {tab === "summary" ? (
        <div className="space-y-6">
          {loading || !report ? (
            <p className="text-sm text-tf-muted">Loading summary…</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-4 text-sm text-tf-muted">
                <span>{report.metrics.filteredComplete} complete{report.filter ? " (filtered)" : ""}</span>
                <span>{Math.round(report.metrics.completionRate * 100)}% completion</span>
                {report.metrics.medianDurationMs != null ? (
                  <span>Median time {formatMs(report.metrics.medianDurationMs)}</span>
                ) : null}
                {report.metrics.dateRange.earliest ? (
                  <span>
                    {formatLocal(report.metrics.dateRange.earliest)}
                    {report.metrics.dateRange.latest && report.metrics.dateRange.latest !== report.metrics.dateRange.earliest
                      ? ` – ${formatLocal(report.metrics.dateRange.latest)}`
                      : ""}
                  </span>
                ) : null}
              </div>

              {showCountsFirst && report.metrics.complete > 0 ? (
                <p className="text-sm text-tf-muted">Early results: showing counts because you have fewer than 10 complete responses.</p>
              ) : null}

              <div className="rounded-xl border border-tf-line bg-tf-surface p-4">
                <h2 className="text-base font-medium text-tf-ink">Filter by answer</h2>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
                  <label className="flex min-w-[12rem] flex-1 flex-col text-sm">
                    <span className="mb-1 text-tf-muted">Question</span>
                    <select
                      className="rounded-[10px] border border-tf-line bg-tf-paper px-3 py-2 focus-tf"
                      value={filterBlock}
                      onChange={(e) => {
                        setFilterBlock(e.target.value);
                        setFilterOption("");
                      }}
                    >
                      <option value="">All responses</option>
                      {report.filterOptions.map((q) => (
                        <option key={q.blockKey} value={q.blockKey}>
                          {q.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex min-w-[12rem] flex-1 flex-col text-sm">
                    <span className="mb-1 text-tf-muted">Answer</span>
                    <select
                      className="rounded-[10px] border border-tf-line bg-tf-paper px-3 py-2 focus-tf"
                      value={filterOption}
                      disabled={!filterBlock}
                      onChange={(e) => setFilterOption(e.target.value)}
                    >
                      <option value="">Choose…</option>
                      {filterOptionsForBlock.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="button" className="tf-btn-primary text-sm focus-tf" disabled={!filterBlock || !filterOption} onClick={applyFilter}>
                    Apply filter
                  </button>
                </div>
              </div>

              {report.findings.length > 0 ? (
                <section>
                  <h2 className="mb-3 text-base font-medium text-tf-ink">Key findings</h2>
                  <ul className="space-y-2">
                    {report.findings.map((f) => (
                      <FindingCard key={f.id} finding={f} onJump={jumpToChart} />
                    ))}
                  </ul>
                </section>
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
                    onBarClick={(blockKey, optionId, label) =>
                      setDrawer({ mode: "drill", blockKey, optionId, label })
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
                  const preview = sub.answers
                    .slice(0, 2)
                    .map((a) => a.display)
                    .filter(Boolean)
                    .join(" · ");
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
                          {preview || "View answers"}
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

      {drawer ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/30 p-0 sm:p-4">
          <button type="button" className="absolute inset-0" aria-label="Close panel" onClick={() => setDrawer(null)} />
          <aside className="relative flex h-full w-full max-w-md flex-col border-l border-tf-line bg-tf-surface shadow-xl sm:max-h-[100dvh] sm:rounded-l-xl">
            <header className="flex items-start justify-between gap-2 border-b border-tf-line px-4 py-3">
              <div>
                <h2 className="text-base font-medium text-tf-ink">
                  {drawer.mode === "drill" ? drawer.label : "Response detail"}
                </h2>
                {drawer.mode === "drill" ? (
                  <p className="text-xs text-tf-muted">{drawerRows.length} responses</p>
                ) : null}
              </div>
              <button type="button" className="rounded-lg p-2 hover:bg-tf-subtle focus-tf" onClick={() => setDrawer(null)}>
                <IconXMark />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              {drawer.mode === "drill" ? (
                <ul className="space-y-2">
                  {drawerRows.map((sub) => (
                    <li key={sub.id}>
                      <button
                        type="button"
                        className="w-full rounded-lg border border-tf-line px-3 py-2 text-left text-sm hover:border-tf-accent/40 focus-tf"
                        onClick={() => setDrawer({ mode: "submission", submissionId: sub.id })}
                      >
                        <span className="block text-tf-ink">{formatLocal(sub.startedAt)}</span>
                        <span className="text-xs text-tf-muted capitalize">{sub.status.toLowerCase()}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : activeSubmission ? (
                <div className="space-y-4">
                  <p className="text-xs text-tf-muted">
                    {formatLocal(activeSubmission.startedAt)} · {activeSubmission.status.toLowerCase()}
                    {activeSubmission.durationMs ? ` · ${formatMs(activeSubmission.durationMs)}` : ""}
                  </p>
                  <dl className="space-y-3">
                    {activeSubmission.answers.map((a) => (
                      <div key={a.blockKey}>
                        <dt className="text-sm font-medium text-tf-ink">{a.title}</dt>
                        <dd className="mt-1 text-sm text-tf-ink-2">{a.display || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={`/forms/${formId}/results?submission=${encodeURIComponent(activeSubmission.id)}`}
                    className="text-sm text-tf-accent hover:underline"
                  >
                    Permalink
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-tf-muted">Loading…</p>
              )}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}