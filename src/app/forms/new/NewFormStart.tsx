"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewFormStart() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);

  async function createBlank() {
    setBusy(true);
    try {
      const res = await fetch("/api/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");
      router.push(`/forms/${data.form.id}/edit`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function createFromPrompt() {
    const text = prompt.trim();
    if (!text) return;
    setBusy(true);
    try {
      const res = await fetch("/api/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");
      const gen = await fetch(`/api/forms/${data.form.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, autoAudit: true }),
      });
      const genData = await gen.json();
      if (!gen.ok) throw new Error(genData.error ?? "Generate failed");
      router.push(`/forms/${data.form.id}/edit`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-12">
      <h1 className="text-2xl font-medium text-tf-ink">New form</h1>
      <p className="text-sm text-tf-ink-2">Start blank or describe your goal in one sentence.</p>
      <label className="block text-sm">
        <span className="text-tf-ink-2">Prompt</span>
        <textarea
          className="mt-2 w-full rounded-[10px] border border-tf-line px-3 py-2 focus-tf"
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Find out why new users drop off during wallet connect."
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="tf-btn-primary focus-tf" disabled={busy || !prompt.trim()} onClick={() => void createFromPrompt()}>
          Generate draft
        </button>
        <button type="button" className="tf-btn-secondary focus-tf" disabled={busy} onClick={() => void createBlank()}>
          Blank form
        </button>
      </div>
    </div>
  );
}