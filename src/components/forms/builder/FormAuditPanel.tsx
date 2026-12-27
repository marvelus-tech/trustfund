"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

import type { FormAuditResult } from "@/lib/forms/ai/audit-form";
import type { FormBlock } from "@/lib/forms/schema";

/** Below sticky cluster banner + site header (`layout.tsx` uses `z-40`). */
const AUDIT_DRAWER_TOP = "top-20 md:top-[4.75rem]";

export function FormAuditPanel({
  audit,
  open,
  onClose,
  onApplyRewrite,
}: {
  audit: FormAuditResult | null;
  open: boolean;
  onClose: () => void;
  onApplyRewrite: (blockKey: string, rewrite: Partial<FormBlock>) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[200] bg-black/25"
        aria-label="Close script auditor"
        onClick={onClose}
      />
      <div
        className={`fixed ${AUDIT_DRAWER_TOP} bottom-0 right-0 z-[201] flex w-full max-w-md flex-col border-l border-tf-line bg-tf-surface shadow-xl`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-audit-title"
      >
        <header className="flex items-center justify-between border-b border-tf-line px-4 py-3">
          <AuditHeader audit={audit} />
          <button type="button" className="tf-btn-secondary text-sm focus-tf" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          {!audit ? (
            <p className="text-sm text-tf-ink-2">Run audit to see suggestions.</p>
          ) : audit.issues.length === 0 ? (
            <p className="text-sm text-tf-ink-2">No issues found. Your script looks clear.</p>
          ) : (
            <ul className="space-y-3">
              {audit.issues.map((issue, i) => (
                <li key={i} className="rounded-xl border border-tf-line p-3 text-sm">
                  <p className="font-medium text-tf-ink">{issue.line}</p>
                  <p className="mt-1 text-tf-ink-2">{issue.reason}</p>
                  <p className="mt-2 text-tf-ink-3">{issue.suggestion}</p>
                  {issue.blockKey && issue.rewrite ? (
                    <button
                      type="button"
                      className="mt-2 tf-btn-secondary text-xs focus-tf"
                      onClick={() => onApplyRewrite(issue.blockKey!, issue.rewrite!)}
                    >
                      Apply rewrite
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>,
    document.body,
  );
}

function AuditHeader({ audit }: { audit: FormAuditResult | null }) {
  return (
    <div>
      <h2 id="form-audit-title" className="text-base font-medium text-tf-ink">
        Script auditor
      </h2>
      {audit ? (
        <p className="font-mono text-xs text-tf-ink-3">Clarity score {audit.clarityScore}/100</p>
      ) : null}
    </div>
  );
}