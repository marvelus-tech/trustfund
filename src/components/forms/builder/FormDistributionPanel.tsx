"use client";

import { useCallback, useState } from "react";

import type { FormSettings } from "@/lib/forms/settings";

type Props = {
  formId: string;
  slug: string;
  kind: string;
  agentSubmitEnabled: boolean;
  settings: FormSettings;
  published: boolean;
};

export function FormDistributionPanel({ formId, slug, kind, agentSubmitEnabled, settings, published }: Props) {
  const [agentEnabled, setAgentEnabled] = useState(agentSubmitEnabled);
  const [agentDiscoverable, setAgentDiscoverable] = useState(settings.agentDiscoverable !== false);
  const [showViralCta, setShowViralCta] = useState(settings.showViralCta !== false);
  const [saving, setSaving] = useState(false);

  const save = useCallback(
    async (patch: Partial<FormSettings> & { agentSubmitEnabled?: boolean }) => {
      setSaving(true);
      try {
        const nextSettings: FormSettings = {
          ...settings,
          agentDiscoverable,
          showViralCta,
          ...patch,
        };
        if (patch.agentDiscoverable !== undefined) setAgentDiscoverable(patch.agentDiscoverable);
        if (patch.showViralCta !== undefined) setShowViralCta(patch.showViralCta);
        if (patch.agentSubmitEnabled !== undefined) setAgentEnabled(patch.agentSubmitEnabled);

        const res = await fetch(`/api/forms/${formId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            settings: nextSettings,
            agentSubmitEnabled: patch.agentSubmitEnabled ?? agentEnabled,
          }),
        });
        if (!res.ok) alert("Could not save distribution settings");
      } finally {
        setSaving(false);
      }
    },
    [agentDiscoverable, agentEnabled, formId, settings, showViralCta],
  );

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${origin}/f/${slug}`;
  const iframe = `<iframe src="${shareUrl}?embed=1" width="100%" height="640" style="border:0" title="nTrust form"></iframe>`;
  const script = `<div data-ntrust-form="${slug}"></div>\n<script src="${origin}/embed/forms.js" async></script>`;

  return (
    <div className="mt-6 border-t border-tf-line pt-4">
      <p className="mb-2 font-mono text-xs uppercase tracking-wide text-tf-ink-3">Share and embed</p>
      {!published ? <p className="mb-2 text-xs text-tf-muted">Publish to share a live link.</p> : null}
      <label className="mb-2 block text-xs text-tf-ink-2">
        Link
        <input readOnly className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1 font-mono text-[11px]" value={shareUrl} onFocus={(e) => e.target.select()} />
      </label>
      <label className="mb-2 block text-xs text-tf-ink-2">
        Iframe
        <textarea readOnly className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1 font-mono text-[11px]" rows={2} value={iframe} onFocus={(e) => e.target.select()} />
      </label>
      <label className="mb-3 block text-xs text-tf-ink-2">
        Script loader
        <textarea readOnly className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1 font-mono text-[11px]" rows={3} value={script} onFocus={(e) => e.target.select()} />
      </label>

      {kind === "STANDALONE" ? (
        <div className="space-y-2 border-t border-tf-line pt-3">
          <p className="font-mono text-xs uppercase tracking-wide text-tf-ink-3">Agents and viral CTA</p>
          <label className="flex items-center gap-2 text-sm text-tf-ink-2">
            <input
              type="checkbox"
              checked={agentEnabled}
              disabled={saving}
              onChange={(e) => void save({ agentSubmitEnabled: e.target.checked })}
            />
            Allow agent submissions
          </label>
          <label className="flex items-center gap-2 text-sm text-tf-ink-2">
            <input
              type="checkbox"
              checked={agentDiscoverable}
              disabled={saving || !agentEnabled}
              onChange={(e) => void save({ agentDiscoverable: e.target.checked })}
            />
            List in agent discovery
          </label>
          <label className="flex items-center gap-2 text-sm text-tf-ink-2">
            <input
              type="checkbox"
              checked={showViralCta}
              disabled={saving}
              onChange={(e) => void save({ showViralCta: e.target.checked })}
            />
            Show thank-you CTA for nTrust Forms
          </label>
        </div>
      ) : null}
    </div>
  );
}