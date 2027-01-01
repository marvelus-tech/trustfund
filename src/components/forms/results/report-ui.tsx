"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { KeyFinding } from "@/lib/forms/analytics/findings";

import { IconFunnel, IconXMark } from "./icons";

const DRAWER_TOP = "top-20 md:top-[4.75rem]";

export function shortFilterTopic(title: string): string {
  const t = title.trim();
  if (/which chains/i.test(t)) return "Chains";
  if (/wallet/i.test(t)) return "Wallets";
  if (t.length > 28) return `${t.slice(0, 25)}…`;
  return t.replace(/\?$/u, "");
}

export function ReportMetricsCard({
  responseCount,
  totalComplete,
  isFiltered,
  completionRate,
  medianDurationMs,
}: {
  responseCount: number;
  totalComplete: number;
  isFiltered: boolean;
  completionRate: number;
  medianDurationMs: number | null;
}) {
  const formatMs = (ms: number | null) => {
    if (ms == null) return "—";
    if (ms < 1000) return `${ms}ms`;
    return `${Math.round(ms / 1000)}s`;
  };

  const responseDisplay =
    isFiltered && totalComplete > 0 ? `${responseCount} of ${totalComplete}` : String(responseCount);

  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl border border-tf-line bg-tf-surface p-4 sm:grid-cols-3 sm:gap-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-tf-muted">Responses</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-tf-ink">{responseDisplay}</p>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-tf-muted">Completion rate</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-tf-ink">{Math.round(completionRate * 100)}%</p>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <p className="text-xs font-medium uppercase tracking-wide text-tf-muted">Median time</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-tf-ink">{formatMs(medianDurationMs)}</p>
      </div>
    </div>
  );
}

export function ReportFilterBar({
  filterBlock,
  filterOption,
  filterOptions,
  optionsForBlock,
  onBlockChange,
  onOptionChange,
  onApply,
  onClear,
  activeChipLabel,
  activeCount,
}: {
  filterBlock: string;
  filterOption: string;
  filterOptions: { blockKey: string; title: string }[];
  optionsForBlock: { id: string; label: string }[];
  onBlockChange: (blockKey: string) => void;
  onOptionChange: (optionId: string) => void;
  onApply: () => void;
  onClear: () => void;
  activeChipLabel?: string | null;
  activeCount?: number | null;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const chipActive = activeChipLabel && activeCount != null;

  return (
    <div ref={wrapRef} className="relative flex flex-wrap items-center gap-2">
      {chipActive ? (
        <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-tf-accent/30 bg-tf-accent-soft py-1 pl-3 pr-1.5 text-sm text-tf-ink">
          <span className="truncate">
            {activeChipLabel}, {activeCount} responses
          </span>
          <button
            type="button"
            className="rounded-full p-1 text-tf-ink hover:bg-tf-surface focus-tf"
            aria-label="Remove filter"
            onClick={onClear}
          >
            <IconXMark className="h-4 w-4" />
          </button>
        </span>
      ) : null}
      <button
        type="button"
        className="tf-btn-secondary inline-flex items-center gap-2 text-sm focus-tf"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <IconFunnel />
        {chipActive ? "Change filter" : "Filter"}
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-30 mt-2 w-[min(100vw-2rem,22rem)] rounded-xl border border-tf-line bg-tf-surface p-4 shadow-lg">
          <p className="mb-3 text-sm font-medium text-tf-ink">Filter by answer</p>
          <div className="space-y-3">
            <label className="flex flex-col text-sm">
              <span className="mb-1 text-tf-muted">Question</span>
              <select
                className="rounded-[10px] border border-tf-line bg-tf-paper px-3 py-2 focus-tf"
                value={filterBlock}
                onChange={(e) => onBlockChange(e.target.value)}
              >
                <option value="">All responses</option>
                {filterOptions.map((q) => (
                  <option key={q.blockKey} value={q.blockKey}>
                    {q.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-sm">
              <span className="mb-1 text-tf-muted">Answer</span>
              <select
                className="rounded-[10px] border border-tf-line bg-tf-paper px-3 py-2 focus-tf"
                value={filterOption}
                disabled={!filterBlock}
                onChange={(e) => onOptionChange(e.target.value)}
              >
                <option value="">Choose an answer</option>
                {optionsForBlock.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="tf-btn-primary w-full text-sm focus-tf"
              disabled={!filterBlock || !filterOption}
              onClick={() => {
                onApply();
                setOpen(false);
              }}
            >
              Apply filter
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ReportFindingList({
  findings,
  onJump,
}: {
  findings: KeyFinding[];
  onJump: (blockKey: string) => void;
}) {
  if (!findings.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-medium text-tf-ink">Key findings</h2>
      <ul className="space-y-3">
        {findings.map((f) => {
          const body = (
            <>
              <p className="text-base leading-snug text-tf-ink">
                {f.headline}
                {f.emphasis != null ? (
                  <span className="ml-1 font-semibold tabular-nums text-tf-accent">{f.emphasis}</span>
                ) : null}
                {f.headlineSuffix ?? null}
              </p>
              {f.detail ? <p className="mt-1.5 text-sm text-tf-muted">{f.detail}</p> : null}
            </>
          );
          if (!f.blockKey) {
            return (
              <li key={f.id} className="rounded-xl border border-tf-line bg-tf-paper px-4 py-4">
                {body}
              </li>
            );
          }
          return (
            <li key={f.id}>
              <button
                type="button"
                className="w-full rounded-xl border border-tf-line bg-tf-paper px-4 py-4 text-left transition hover:border-tf-accent/35 hover:bg-tf-accent-soft/40 focus-tf"
                onClick={() => onJump(f.blockKey)}
              >
                {body}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ResponsePreviewText({ parts }: { parts: string[] }) {
  const clean = parts.map((p) => p.trim()).filter(Boolean);
  if (!clean.length) return <span className="text-tf-muted">View answers</span>;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {clean.map((part, i) => (
        <span key={i} className="rounded-md bg-tf-subtle px-2 py-0.5 text-xs text-tf-ink">
          {part}
        </span>
      ))}
    </span>
  );
}

type DrawerSubmission = {
  id: string;
  status: string;
  startedAt: string;
  durationMs: number | null;
  answers: { title?: string; display: string }[];
};

export function ReportResponseDrawer({
  open,
  onClose,
  mode,
  drillQuestionTitle,
  drillOptionLabel,
  drillCount,
  rows,
  activeSubmission,
  formatLocal,
  formatMs,
  formId,
  onOpenSubmission,
}: {
  open: boolean;
  onClose: () => void;
  mode: "drill" | "submission";
  drillQuestionTitle?: string;
  drillOptionLabel?: string;
  drillCount?: number;
  rows: DrawerSubmission[];
  activeSubmission?: DrawerSubmission | null;
  formatLocal: (iso: string) => string;
  formatMs: (ms: number | null) => string;
  formId?: string;
  onOpenSubmission: (id: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const title =
    mode === "drill" && drillQuestionTitle && drillOptionLabel
      ? `${drillOptionLabel}`
      : "Response detail";

  const subtitle =
    mode === "drill" && drillQuestionTitle
      ? `${drillQuestionTitle}${drillCount != null ? `, ${drillCount} responses` : ""}`
      : null;

  return createPortal(
    <>
      <button type="button" className="fixed inset-0 z-[200] bg-black/25" aria-label="Close panel" onClick={onClose} />
      <aside
        className={`fixed ${DRAWER_TOP} bottom-0 right-0 z-[201] flex w-full max-w-md flex-col border-l border-tf-line bg-tf-surface shadow-xl`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-drawer-title"
      >
        <header className="flex items-start justify-between gap-3 border-b border-tf-line px-4 py-3">
          <div className="min-w-0">
            <h2 id="report-drawer-title" className="text-base font-medium text-tf-ink">
              {title}
            </h2>
            {subtitle ? <p className="mt-0.5 text-sm text-tf-muted">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="shrink-0 rounded-lg border border-tf-line p-2 text-tf-ink hover:bg-tf-subtle focus-tf"
            onClick={onClose}
            aria-label="Close"
          >
            <IconXMark className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          {mode === "drill" ? (
            <ul className="space-y-2">
              {rows.map((sub) => {
                const preview = sub.answers.map((a) => a.display).filter(Boolean).slice(0, 4);
                return (
                  <li key={sub.id}>
                    <div className="rounded-xl border border-tf-line p-3">
                      <p className="text-sm font-medium text-tf-ink">{formatLocal(sub.startedAt)}</p>
                      <div className="mt-2">
                        <ResponsePreviewText parts={preview} />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          className="text-sm font-medium text-tf-accent hover:underline focus-tf"
                          onClick={() => onOpenSubmission(sub.id)}
                        >
                          Open full response
                        </button>
                        {formId ? (
                          <Link
                            href={`/forms/${formId}/results?submission=${encodeURIComponent(sub.id)}`}
                            className="text-sm text-tf-muted hover:text-tf-ink hover:underline"
                          >
                            Permalink
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : activeSubmission ? (
            <div className="space-y-4">
              <p className="text-sm text-tf-muted">
                {formatLocal(activeSubmission.startedAt)}, {activeSubmission.status.toLowerCase()}
                {activeSubmission.durationMs ? `, ${formatMs(activeSubmission.durationMs)}` : ""}
              </p>
              <dl className="space-y-3">
                {activeSubmission.answers.map((a, i) => (
                  <div key={i}>
                    <dt className="text-sm font-medium text-tf-ink">{a.title ?? "Answer"}</dt>
                    <dd className="mt-1 text-sm text-tf-ink-2">{a.display || "—"}</dd>
                  </div>
                ))}
              </dl>
              {formId ? (
                <Link
                  href={`/forms/${formId}/results?submission=${encodeURIComponent(activeSubmission.id)}`}
                  className="inline-block text-sm font-medium text-tf-accent hover:underline"
                >
                  Permalink to this response
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-tf-muted">Loading…</p>
          )}
        </div>
      </aside>
    </>,
    document.body,
  );
}