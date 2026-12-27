"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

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

type ThemeQuote = {
  text: string;
  submissionId: string;
  blockKey: string;
  mediaAssetId?: string;
  timestampSeconds?: number;
};

type Theme = {
  id: string;
  label: string;
  count: number;
  quotes: ThemeQuote[];
};

type WebhookRow = {
  id: string;
  url: string;
  enabled: boolean;
  deliveries: {
    id: string;
    status: string;
    attempts: number;
    lastError: string | null;
    createdAt: string;
  }[];
};

function formatMs(ms: number | null) {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${Math.round(ms / 1000)}s`;
}

export function FormResultsDashboard({
  formId,
  slug,
  focusSubmissionId,
}: {
  formId: string;
  slug: string;
  focusSubmissionId?: string | null;
}) {
  const [funnel, setFunnel] = useState<FunnelData | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [themeSource, setThemeSource] = useState<string | null>(null);
  const [themesLoading, setThemesLoading] = useState(false);
  const [webhooks, setWebhooks] = useState<WebhookRow[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [newWebhookSecret, setNewWebhookSecret] = useState<string | null>(null);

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

  useEffect(() => {
    void loadFunnel();
    void loadWebhooks();
  }, [loadFunnel, loadWebhooks]);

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

  return (
    <div className="space-y-8">
      {focusSubmissionId ? (
        <p className="rounded-lg border border-tf-line bg-tf-surface-2 px-3 py-2 text-sm text-tf-ink-2">
          Highlighted response{" "}
          <span className="font-mono text-xs text-tf-ink">{focusSubmissionId}</span>
        </p>
      ) : null}

      <section className="rounded-xl border border-tf-line bg-tf-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-medium text-tf-ink">Funnel and timing</h2>
          <button type="button" className="tf-btn-secondary text-sm focus-tf" onClick={() => setShareOpen((o) => !o)}>
            {shareOpen ? "Hide share" : "Share and embed"}
          </button>
        </div>
        {shareOpen ? (
          <span className="mb-4 block space-y-3 text-sm text-tf-ink-2">
            <label className="block">
              Public link
              <input
                readOnly
                className="mt-1 w-full rounded-[10px] border border-tf-line bg-tf-paper px-2 py-1.5 font-mono text-xs"
                value={shareUrl}
                onFocus={(e) => e.target.select()}
              />
            </label>
            <label className="block">
              Inline embed
              <textarea
                readOnly
                className="mt-1 w-full rounded-[10px] border border-tf-line bg-tf-paper px-2 py-1.5 font-mono text-xs"
                rows={3}
                value={embedSnippet}
                onFocus={(e) => e.target.select()}
              />
            </label>
            <p>
              Popup:{" "}
              <code className="font-mono text-xs">{`nTrustForms.popup("${slug}")`}</code> after loading the script.
            </p>
          </span>
        ) : null}
        {funnel ? (
          <div className="space-y-4">
            <p className="text-sm text-tf-muted">
              {funnel.formViews} views · {funnel.starts} starts · {funnel.completions} completions · overall median{" "}
              {formatMs(funnel.overallCompletionTime.medianMs)} (p25 {formatMs(funnel.overallCompletionTime.p25Ms)},
              p75 {formatMs(funnel.overallCompletionTime.p75Ms)})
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

      <section className="rounded-xl border border-tf-line bg-tf-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-medium text-tf-ink">AI themes</h2>
          <button type="button" className="tf-btn-primary text-sm focus-tf" disabled={themesLoading} onClick={() => void runThemes()}>
            {themesLoading ? "Clustering…" : "Run theme clustering"}
          </button>
        </div>
        {themeSource === "model" ? (
          <p className="mb-3 text-xs text-tf-muted">Grouped with AI theme clustering.</p>
        ) : themeSource === "fallback" ? (
          <p className="mb-3 text-xs text-tf-muted">Grouped by keyword overlap (AI clustering unavailable).</p>
        ) : null}
        <ul className="space-y-4">
          {themes.map((theme) => (
            <li key={theme.id} className="border-b border-tf-line pb-4 last:border-0 last:pb-0">
              <p className="font-medium text-tf-ink">
                {theme.label} <span className="font-mono text-xs text-tf-muted">({theme.count})</span>
              </p>
              <ul className="mt-2 space-y-2">
                {theme.quotes.map((q, i) => (
                  <li key={i}>
                    <Link
                      href={`/forms/${formId}/results?submission=${encodeURIComponent(q.submissionId)}${q.mediaAssetId ? `&media=${encodeURIComponent(q.mediaAssetId)}&t=${q.timestampSeconds ?? 0}` : ""}`}
                      className="block rounded-lg border border-tf-line bg-tf-paper px-3 py-2 text-sm text-tf-ink-2 hover:bg-tf-band"
                    >
                      {q.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-tf-line bg-tf-surface p-4">
        <h2 className="mb-3 text-base font-medium text-tf-ink">Webhooks</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          <input
            className="min-w-[200px] flex-1 rounded-[10px] border border-tf-line px-3 py-2 text-sm focus-tf"
            placeholder="https://example.com/hooks/ntrust"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
          />
          <button type="button" className="tf-btn-secondary focus-tf" onClick={() => void addWebhook()}>
            Add webhook
          </button>
        </div>
        {newWebhookSecret ? (
          <p className="mb-3 rounded-lg border border-tf-line bg-tf-paper px-3 py-2 font-mono text-xs text-tf-ink-2">
            Signing secret (shown once): {newWebhookSecret}
          </p>
        ) : null}
        <ul className="space-y-3 text-sm">
          {webhooks.map((w) => (
            <li key={w.id} className="rounded-lg border border-tf-line p-3">
              <p className="font-mono text-xs text-tf-ink">{w.url}</p>
              <p className="text-xs text-tf-muted">{w.enabled ? "Enabled" : "Disabled"}</p>
              {w.deliveries.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-tf-ink-2">
                  {w.deliveries.slice(0, 5).map((d) => (
                    <li key={d.id}>
                      {d.status} · {d.attempts} attempts
                      {d.lastError ? ` · ${d.lastError}` : ""}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}