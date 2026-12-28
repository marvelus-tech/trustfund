"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BlockRenderer } from "@/components/forms/blocks/BlockRenderer";
import { FormAuditPanel } from "@/components/forms/builder/FormAuditPanel";
import { FormDistributionPanel } from "@/components/forms/builder/FormDistributionPanel";
import type { FormSettings } from "@/lib/forms/settings";
import type { FormAuditResult } from "@/lib/forms/ai/audit-form";
import type { FormBlock, FormDraftSchema, LogicRule } from "@/lib/forms/schema";
import { blockTypeSchema } from "@/lib/forms/schema";
import { DEFAULT_FORM_TITLE, isDefaultFormTitle, isPlaceholderFormSlug } from "@/lib/forms/slug-shared";

type FormMeta = {
  id: string;
  title: string;
  slug: string;
  kind: string;
  status: string;
  draftRevision: number;
  layout: FormDraftSchema["layout"];
  publishedVersionNumber: number | null;
  agentSubmitEnabled: boolean;
  settings: FormSettings;
};

const BLOCK_LABELS: Record<string, string> = {
  welcome: "Welcome",
  short_text: "Short text",
  long_text: "Long text",
  single_choice: "Single choice",
  multiple_choice: "Multiple choice",
  yes_no: "Yes / no",
  opinion_scale: "Opinion scale",
  nps: "NPS",
  csat: "CSAT",
  rating: "Rating",
  matrix: "Matrix",
  number: "Number",
  date: "Date",
  email: "Email",
  url: "URL",
  statement: "Statement",
  thank_you: "Thank you",
  prototype_task: "Prototype task",
  media_reaction: "Media reaction",
  wallet_proof: "Wallet proof",
  study_reward: "Study reward",
};

export function FormBuilderStudio({
  formId,
  initialMeta,
  initialSchema,
}: {
  formId: string;
  initialMeta: FormMeta;
  initialSchema: FormDraftSchema;
}) {
  const [meta, setMeta] = useState(initialMeta);
  const [schema, setSchema] = useState(initialSchema);
  const [revision, setRevision] = useState(initialMeta.draftRevision);
  const [selectedKey, setSelectedKey] = useState<string>(initialSchema.blocks[0]?.key ?? "");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [previewMode, setPreviewMode] = useState<"desktop" | "phone">("desktop");
  const [inserterOpen, setInserterOpen] = useState(false);
  const [inserterFilter, setInserterFilter] = useState("");
  const [auditOpen, setAuditOpen] = useState(false);
  const [audit, setAudit] = useState<FormAuditResult | null>(null);
  const [generatePrompt, setGeneratePrompt] = useState("");
  const [generateBusy, setGenerateBusy] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Last title persisted on the server; header input updates `meta.title` live while typing. */
  const savedTitleRef = useRef(initialMeta.title);

  const selected = schema.blocks.find((b) => b.key === selectedKey) ?? schema.blocks[0];

  const persistFormTitle = useCallback(
    async (title: string) => {
      const trimmed = title.trim().slice(0, 200);
      if (!trimmed || trimmed === savedTitleRef.current) return;
      setSaveState("saving");
      const res = await fetch(`/api/forms/${formId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmed,
          refreshSlug: isPlaceholderFormSlug(meta.slug),
        }),
      });
      if (!res.ok) {
        setSaveState("error");
        return;
      }
      const data = await res.json();
      savedTitleRef.current = data.form.title;
      setMeta(data.form);
      setSaveState("saved");
    },
    [formId, meta.slug],
  );

  const persist = useCallback(
    async (nextSchema: FormDraftSchema, nextRevision: number, layout?: FormDraftSchema["layout"]) => {
      setSaveState("saving");
      const res = await fetch(`/api/forms/${formId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftSchema: nextSchema,
          draftRevision: nextRevision,
          layout: layout ?? nextSchema.layout,
        }),
      });
      if (!res.ok) {
        setSaveState("error");
        return;
      }
      const data = await res.json();
      setMeta(data.form);
      setRevision(data.form.draftRevision);
      setSaveState("saved");
    },
    [formId],
  );

  const scheduleSave = useCallback(
    (nextSchema: FormDraftSchema) => {
      setSchema(nextSchema);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void persist(nextSchema, revision);
      }, 800);
    },
    [persist, revision],
  );

  const updateBlock = (key: string, patch: Partial<FormBlock>) => {
    const block = schema.blocks.find((b) => b.key === key);
    const next = {
      ...schema,
      blocks: schema.blocks.map((b) => (b.key === key ? { ...b, ...patch } as FormBlock : b)),
    };
    scheduleSave(next);
    if (
      block?.type === "welcome" &&
      typeof patch.title === "string" &&
      isDefaultFormTitle(meta.title) &&
      meta.status === "DRAFT"
    ) {
      const welcomeTitle = patch.title.trim();
      if (welcomeTitle && welcomeTitle !== DEFAULT_FORM_TITLE) {
        void persistFormTitle(welcomeTitle);
      }
    }
  };

  const insertBlock = (type: FormBlock["type"]) => {
    const key = `${type}_${Date.now().toString(36)}`;
    const base = defaultBlock(type, key);
    const thanksIndex = schema.blocks.findIndex((b) => b.type === "thank_you");
    const blocks = [...schema.blocks];
    if (thanksIndex === -1) blocks.push(base);
    else blocks.splice(thanksIndex, 0, base);
    scheduleSave({ ...schema, blocks });
    setSelectedKey(key);
    setInserterOpen(false);
  };

  const runAudit = useCallback(async () => {
    const res = await fetch(`/api/forms/${formId}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draftSchema: schema }),
    });
    const data = await res.json();
    if (res.ok) {
      setAudit(data.audit);
      setAuditOpen(true);
    } else {
      alert(data.error ?? "Audit failed");
    }
  }, [formId, schema]);

  const runGenerate = useCallback(async () => {
    const prompt = generatePrompt.trim();
    if (!prompt) return;
    setGenerateBusy(true);
    try {
      const res = await fetch(`/api/forms/${formId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, layout: schema.layout, autoAudit: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Generate failed");
        return;
      }
      setSchema(data.draftSchema);
      setAudit(data.audit ?? null);
      setAuditOpen(Boolean(data.audit));
      setRevision(data.form.draftRevision);
      savedTitleRef.current = data.form.title;
      setMeta((m) => ({ ...m, title: data.form.title, draftRevision: data.form.draftRevision }));
      setGeneratePrompt("");
    } finally {
      setGenerateBusy(false);
    }
  }, [formId, generatePrompt, schema.layout]);

  const publish = useCallback(async () => {
    if (!confirm("Publish this form? Respondents will see the new version.")) return;
    const res = await fetch(`/api/forms/${formId}/publish`, { method: "POST" });
    const data = await res.json();
    if (res.ok) setMeta(data.form);
    else alert(data.error ?? "Publish failed");
  }, [formId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setInserterOpen(true);
      }
      if (e.key === "/" && !inserterOpen && (e.target as HTMLElement).tagName !== "INPUT") {
        e.preventDefault();
        setInserterOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPreviewMode((m) => (m === "desktop" ? "phone" : "desktop"));
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void publish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inserterOpen, publish]);

  const inserterTypes = useMemo(() => {
    const types = blockTypeSchema.options.filter((t) => t !== "welcome");
    const q = inserterFilter.trim().toLowerCase();
    if (!q) return types;
    return types.filter((t) => BLOCK_LABELS[t]?.toLowerCase().includes(q) || t.includes(q));
  }, [inserterFilter]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-tf-paper">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-tf-line px-4 py-3">
        <div className="min-w-[12rem] flex-1">
          <label className="block">
            <span className="sr-only">Form title</span>
            <input
              className="w-full max-w-md rounded-[10px] border border-transparent bg-transparent px-1 py-0.5 text-lg font-medium text-tf-ink hover:border-tf-line focus:border-tf-line focus:bg-tf-surface focus-tf"
              value={meta.title}
              onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))}
              onBlur={(e) => void persistFormTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
            />
          </label>
          <p className="font-mono text-xs text-tf-ink-3">
            /f/{meta.slug}
            {" · "}
            {saveState === "saving" ? "Saving…" : saveState === "error" ? "Save failed" : "Saved"}
            {meta.publishedVersionNumber ? ` · Live v${meta.publishedVersionNumber}` : " · Draft only"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-tf-ink-2">
            Layout
            <select
              className="rounded-[10px] border border-tf-line bg-tf-surface px-2 py-1 focus-tf"
              value={schema.layout}
              onChange={(e) => {
                const layout = e.target.value as FormDraftSchema["layout"];
                scheduleSave({ ...schema, layout });
              }}
            >
              <option value="FOCUSED_FLOW">Focused Flow</option>
              <option value="STUDY_SHEET">Study Sheet</option>
            </select>
          </label>
          <button type="button" className="tf-btn-secondary focus-tf" onClick={() => void runAudit()}>
            Audit script
          </button>
          <button
            type="button"
            className="tf-btn-secondary focus-tf"
            onClick={() => setPreviewMode((m) => (m === "desktop" ? "phone" : "desktop"))}
          >
            {previewMode === "desktop" ? "Phone preview" : "Desktop preview"}
          </button>
          <a
            className="tf-btn-secondary focus-tf"
            href={`/f/${meta.slug}?preview=1`}
            target="_blank"
            rel="noreferrer"
          >
            Open runner
          </a>
          <button type="button" className="tf-btn-primary focus-tf" onClick={() => void publish()}>
            Publish
          </button>
        </div>
      </header>

      <div className="border-b border-tf-line px-4 py-3">
        <label className="block text-sm text-tf-ink-2">
          Prompt to draft
          <div className="mt-1 flex flex-wrap gap-2">
            <input
              className="min-w-[200px] flex-1 rounded-[10px] border border-tf-line bg-tf-surface px-3 py-2 text-tf-ink focus-tf"
              placeholder="One sentence goal for this form…"
              value={generatePrompt}
              onChange={(e) => setGeneratePrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void runGenerate();
                }
              }}
            />
            <button
              type="button"
              className="tf-btn-secondary focus-tf"
              disabled={generateBusy}
              onClick={() => void runGenerate()}
            >
              {generateBusy ? "Generating…" : "Generate draft"}
            </button>
          </div>
        </label>
      </div>

      <div className="grid flex-1 lg:grid-cols-[240px_1fr_280px]">
        <aside className="border-b border-tf-line p-3 lg:border-b-0 lg:border-r">
          <p className="mb-2 font-mono text-xs uppercase tracking-wide text-tf-ink-3">Outline</p>
          <ul className="space-y-1">
            {schema.blocks.map((b) => (
              <li key={b.key}>
                <button
                  type="button"
                  className={`w-full rounded-lg px-2 py-1.5 text-left text-sm focus-tf ${
                    selectedKey === b.key ? "bg-tf-accent-soft text-tf-ink" : "text-tf-ink-2 hover:bg-tf-band"
                  }`}
                  onClick={() => setSelectedKey(b.key)}
                >
                  {BLOCK_LABELS[b.type] ?? b.type}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-3 w-full tf-btn-secondary text-sm focus-tf" onClick={() => setInserterOpen(true)}>
            Add block (⌘K)
          </button>
        </aside>

        <main className="border-b border-tf-line p-4 lg:border-b-0">
          <div
            className={`mx-auto transition-[max-width] duration-200 ${
              previewMode === "phone" ? "max-w-sm" : "max-w-2xl"
            }`}
          >
            {selected ? (
              <div className="rounded-2xl border border-tf-line bg-tf-surface p-6">
                <BlockRenderer
                  block={selected}
                  value={undefined}
                  onChange={() => undefined}
                />
                {selected.type !== "welcome" &&
                selected.type !== "thank_you" &&
                selected.type !== "study_reward" ? (
                  <label className="mt-4 flex items-center gap-2 text-sm text-tf-ink-2">
                    <input
                      type="checkbox"
                      checked={selected.required !== false}
                      onChange={(e) => updateBlock(selected.key, { required: e.target.checked } as Partial<FormBlock>)}
                    />
                    Required
                  </label>
                ) : null}
              </div>
            ) : null}
          </div>
        </main>

        <aside className="p-3">
          <p className="mb-2 font-mono text-xs uppercase tracking-wide text-tf-ink-3">Settings</p>
          {selected ? <BlockSettings block={selected} onChange={(patch) => updateBlock(selected.key, patch)} /> : null}
          <LogicEditor
            schema={schema}
            onChange={(logic) => scheduleSave({ ...schema, logic })}
          />
          <FormDistributionPanel
            formId={formId}
            slug={meta.slug}
            kind={meta.kind}
            agentSubmitEnabled={meta.agentSubmitEnabled}
            settings={meta.settings}
            published={Boolean(meta.publishedVersionNumber)}
          />
        </aside>
      </div>

      <FormAuditPanel
        audit={audit}
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        onApplyRewrite={(blockKey, rewrite) => {
          updateBlock(blockKey, rewrite);
        }}
      />

      {inserterOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/20 p-6 pt-24">
          <div className="w-full max-w-md rounded-2xl border border-tf-line bg-tf-surface p-4 shadow-lg">
            <input
              autoFocus
              className="w-full border-b border-tf-line bg-transparent py-2 text-tf-ink focus-tf"
              placeholder="Search blocks…"
              value={inserterFilter}
              onChange={(e) => setInserterFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setInserterOpen(false);
                if (e.key === "Enter" && inserterTypes[0]) insertBlock(inserterTypes[0]);
              }}
            />
            <ul className="mt-3 max-h-64 overflow-y-auto">
              {inserterTypes.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-tf-band focus-tf"
                    onClick={() => insertBlock(t)}
                  >
                    {BLOCK_LABELS[t] ?? t}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function BlockSettings({
  block,
  onChange,
}: {
  block: FormBlock;
  onChange: (patch: Partial<FormBlock>) => void;
}) {
  return (
    <div className="space-y-3 text-sm">
      {"title" in block ? (
        <label className="block">
          <span className="text-tf-ink-3">Title</span>
          <input
            className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1.5 focus-tf"
            value={block.title}
            onChange={(e) => onChange({ title: e.target.value } as Partial<FormBlock>)}
          />
        </label>
      ) : null}
      {"body" in block && block.type !== "statement" ? (
        <label className="block">
          <span className="text-tf-ink-3">Body</span>
          <textarea
            className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1.5 focus-tf"
            value={block.body ?? ""}
            onChange={(e) => onChange({ body: e.target.value } as Partial<FormBlock>)}
          />
        </label>
      ) : null}
      {block.type === "single_choice" || block.type === "multiple_choice" ? (
        <div className="space-y-2">
          <p className="text-tf-ink-3">Choices</p>
          {block.options.map((opt, idx) => (
            <input
              key={opt.id}
              className="w-full rounded-[10px] border border-tf-line px-2 py-1 focus-tf"
              value={opt.label}
              onChange={(e) => {
                const options = block.options.map((o, i) =>
                  i === idx ? { ...o, label: e.target.value } : o,
                );
                onChange({ options } as Partial<FormBlock>);
              }}
            />
          ))}
        </div>
      ) : null}
      {block.type === "welcome" && "buttonLabel" in block ? (
        <label className="block">
          <span className="text-tf-ink-3">Start button</span>
          <input
            className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1.5 focus-tf"
            value={block.buttonLabel ?? "Start"}
            onChange={(e) => onChange({ buttonLabel: e.target.value } as Partial<FormBlock>)}
          />
        </label>
      ) : null}
      {block.type === "thank_you" ? (
        <ThankYouBlockSettings block={block} onChange={onChange} />
      ) : null}
    </div>
  );
}

function ThankYouBlockSettings({
  block,
  onChange,
}: {
  block: Extract<FormBlock, { type: "thank_you" }>;
  onChange: (patch: Partial<FormBlock>) => void;
}) {
  const updateChoice = (
    which: "primaryChoice" | "secondaryChoice",
    patch: Partial<NonNullable<typeof block.primaryChoice>>,
  ) => {
    const current = block[which] ?? { label: "" };
    onChange({ [which]: { ...current, ...patch } } as Partial<FormBlock>);
  };

  return (
    <div className="space-y-4 border-t border-tf-line pt-3">
      <p className="text-xs font-medium text-tf-ink">End screen buttons</p>
      <p className="text-xs text-tf-ink-3">
        Set both primary and secondary for two CTAs. Use waitlist and live paths; launch mode picks
        the right link. Leave secondary empty to keep the legacy single link and optional viral CTA.
      </p>
      <ChoiceFields
        heading="Primary"
        choice={block.primaryChoice}
        onChange={(patch) => updateChoice("primaryChoice", patch)}
      />
      <ChoiceFields
        heading="Secondary"
        choice={block.secondaryChoice}
        onChange={(patch) => updateChoice("secondaryChoice", patch)}
      />
      {!block.primaryChoice?.label || !block.secondaryChoice?.label ? (
        <LegacyThankYouLinkFields block={block} onChange={onChange} />
      ) : null}
    </div>
  );
}

function ChoiceFields({
  heading,
  choice,
  onChange,
}: {
  heading: string;
  choice?: Extract<FormBlock, { type: "thank_you" }>["primaryChoice"];
  onChange: (patch: Partial<NonNullable<typeof choice>>) => void;
}) {
  return (
    <fieldset className="space-y-2 rounded-lg border border-tf-line p-2">
      <legend className="px-1 text-xs font-medium text-tf-ink-2">{heading}</legend>
      <input
        className="w-full rounded-[10px] border border-tf-line px-2 py-1 focus-tf"
        placeholder="Button label"
        value={choice?.label ?? ""}
        onChange={(e) => onChange({ label: e.target.value })}
      />
      <input
        className="w-full rounded-[10px] border border-tf-line px-2 py-1 focus-tf"
        placeholder="Helper line (optional)"
        value={choice?.helper ?? ""}
        onChange={(e) => onChange({ helper: e.target.value })}
      />
      <input
        className="w-full rounded-[10px] border border-tf-line px-2 py-1 font-mono text-xs focus-tf"
        placeholder="Waitlist path (e.g. /?segment=brand#waitlist)"
        value={choice?.waitlistHref ?? ""}
        onChange={(e) => onChange({ waitlistHref: e.target.value || undefined })}
      />
      <input
        className="w-full rounded-[10px] border border-tf-line px-2 py-1 font-mono text-xs focus-tf"
        placeholder="After launch path (e.g. /forms/new)"
        value={choice?.liveHref ?? ""}
        onChange={(e) => onChange({ liveHref: e.target.value || undefined })}
      />
    </fieldset>
  );
}

function LegacyThankYouLinkFields({
  block,
  onChange,
}: {
  block: Extract<FormBlock, { type: "thank_you" }>;
  onChange: (patch: Partial<FormBlock>) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block">
        <span className="text-tf-ink-3">Legacy button label</span>
        <input
          className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1.5 focus-tf"
          value={block.linkLabel ?? ""}
          onChange={(e) => onChange({ linkLabel: e.target.value } as Partial<FormBlock>)}
        />
      </label>
      <label className="block">
        <span className="text-tf-ink-3">Legacy button URL</span>
        <input
          className="mt-1 w-full rounded-[10px] border border-tf-line px-2 py-1.5 font-mono text-xs focus-tf"
          value={block.linkHref ?? ""}
          onChange={(e) => onChange({ linkHref: e.target.value } as Partial<FormBlock>)}
        />
      </label>
    </div>
  );
}

function LogicEditor({
  schema,
  onChange,
}: {
  schema: FormDraftSchema;
  onChange: (logic: LogicRule[]) => void;
}) {
  const rules = schema.logic;
  const addRule = () => {
    const first = schema.blocks.find((b) => b.type === "yes_no" || b.type === "single_choice");
    if (!first) return;
    const target = schema.blocks.find((b) => b.type === "thank_you");
    onChange([
      ...rules,
      {
        when: { block: first.key, op: "equals", value: "yes" },
        then: target ? { jump: target.key } : { end: true },
      },
    ]);
  };

  return (
    <div className="mt-6 border-t border-tf-line pt-4">
      <p className="mb-2 font-mono text-xs uppercase tracking-wide text-tf-ink-3">Branching</p>
      <ul className="space-y-2 text-xs text-tf-ink-2">
        {rules.map((r, i) => (
          <li key={i} className="rounded-lg border border-tf-line p-2">
            If {r.when.block} {r.when.op} {String(r.when.value ?? "")} then{" "}
            {"jump" in r.then ? `jump ${r.then.jump}` : "end"}
          </li>
        ))}
      </ul>
      <button type="button" className="mt-2 tf-btn-secondary w-full text-xs focus-tf" onClick={addRule}>
        Add rule
      </button>
    </div>
  );
}

function defaultBlock(type: FormBlock["type"], key: string): FormBlock {
  switch (type) {
    case "welcome":
      return { key, type, title: "Welcome", body: "Introduce your form." };
    case "thank_you":
      return { key, type, title: "Thank you", body: "We received your answers." };
    case "short_text":
      return { key, type, title: "Your answer", required: true };
    case "long_text":
      return { key, type, title: "Tell us more", required: true };
    case "single_choice":
      return {
        key,
        type,
        title: "Pick one",
        required: true,
        options: [
          { id: "a", label: "Option A" },
          { id: "b", label: "Option B" },
        ],
      };
    case "multiple_choice":
      return {
        key,
        type,
        title: "Pick any",
        options: [
          { id: "a", label: "Option A" },
          { id: "b", label: "Option B" },
        ],
      };
    case "yes_no":
      return { key, type, title: "Yes or no?", required: true };
    case "nps":
      return { key, type, title: "How likely are you to recommend us?", required: true };
    case "csat":
      return { key, type, title: "How satisfied are you?", required: true };
    case "opinion_scale":
      return { key, type, title: "Rate your agreement", min: 1, max: 5, required: true };
    case "rating":
      return { key, type, title: "Rating", max: 5, style: "stars", required: true };
    case "matrix":
      return {
        key,
        type,
        title: "Matrix question",
        required: true,
        rows: [{ id: "r1", label: "Row 1" }],
        columns: [
          { id: "c1", label: "Low" },
          { id: "c2", label: "High" },
        ],
      };
    case "number":
      return { key, type, title: "Number", required: true };
    case "date":
      return { key, type, title: "Date", required: true };
    case "email":
      return { key, type, title: "Email", required: true };
    case "url":
      return { key, type, title: "Website", required: true };
    case "statement":
      return { key, type, title: "Note", body: "Context for the next questions." };
    case "prototype_task":
      return {
        key,
        type,
        title: "Try the prototype",
        target: { kind: "url", href: "https://example.com" },
        followUps: ["completion", "difficulty"],
        required: true,
      };
    case "media_reaction":
      return {
        key,
        type,
        title: "Record your reaction",
        captureMode: "mic",
        minSeconds: 30,
        maxSeconds: 90,
        required: true,
      };
    case "wallet_proof":
      return {
        key,
        type,
        title: "Verify your wallet",
        body: "Sign once to confirm wallet control.",
        required: true,
      };
    case "study_reward":
      return {
        key,
        type,
        title: "Your USDC reward",
        body: "Paid after the brand approves your submission.",
      };
    default:
      return { key, type: "short_text", title: "Question", required: true };
  }
}