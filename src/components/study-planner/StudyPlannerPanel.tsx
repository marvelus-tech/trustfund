"use client";

import {
  ArrowLeftRight,
  ArrowRight,
  ChartCandlestick,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Image,
  Landmark,
  Layers,
  Minus,
  Plus,
  Shapes,
  Smartphone,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import { NTrustWordmarkText } from "@/components/layout/NTrustWordmark";
import {
  type PlannerPackChoice,
  packParamForHandoff,
  plannerLineItems,
  plannerTotalUsdc,
} from "@/lib/study-planner/display-quote";
import {
  GOAL_LABELS,
  PRODUCT_LABELS,
  SEGMENT_LABELS,
} from "@/lib/study-planner/labels";
import { createStudyHandoffLink } from "@/lib/study-planner/handoff";
import { formatScopeText, scopeSolanaStudy } from "@/lib/study-planner/scope";
import {
  PRODUCT_TYPES,
  STUDY_GOALS,
  USER_SEGMENTS,
  type ProductType,
  type StudyGoal,
  type UserSegment,
} from "@/lib/study-planner/enums";
import { QUOTE_INCLUDES } from "@/lib/study-planner/quote";

import { StudyPlannerWebMcp } from "./StudyPlannerWebMcp";

const PRODUCT_ICONS: Record<ProductType, LucideIcon> = {
  wallet: Wallet,
  dex: ArrowLeftRight,
  perps: ChartCandlestick,
  nft_marketplace: Image,
  payments: CreditCard,
  blink: Zap,
  defi_lending: Landmark,
  staking: Layers,
  consumer_app: Smartphone,
  other: Shapes,
};

const QUICK_COUNTS = [5, 10, 20] as const;
type BriefTab = "tasks" | "screener" | "follow_up";

function clampTesters(n: number): number {
  return Math.min(50, Math.max(1, Math.round(n) || 1));
}

function isProductType(v: string): v is ProductType {
  return (PRODUCT_TYPES as readonly string[]).includes(v);
}
function isStudyGoal(v: string): v is StudyGoal {
  return (STUDY_GOALS as readonly string[]).includes(v);
}
function isUserSegment(v: string): v is UserSegment {
  return (USER_SEGMENTS as readonly string[]).includes(v);
}

export function StudyPlannerPanel() {
  const searchParams = useSearchParams();
  const [productType, setProductType] = useState<ProductType>("dex");
  const [goal, setGoal] = useState<StudyGoal>("swap");
  const [userSegment, setUserSegment] = useState<UserSegment>("active_trader");
  const [testerCount, setTesterCount] = useState(5);
  const [packChoice, setPackChoice] = useState<PlannerPackChoice>("per_tester");
  const [briefTab, setBriefTab] = useState<BriefTab>("tasks");
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const product = searchParams.get("product");
    const goal = searchParams.get("goal");
    const segment = searchParams.get("segment_users");
    const testers = searchParams.get("testers");
    if (product && isProductType(product)) setProductType(product);
    if (goal && isStudyGoal(goal)) setGoal(goal);
    if (segment && isUserSegment(segment)) setUserSegment(segment);
    if (testers) {
      const n = clampTesters(Number(testers));
      setTesterCount(n);
    }
  }, [searchParams]);

  const scope = useMemo(
    () =>
      scopeSolanaStudy({
        product_type: productType,
        goal,
        user_segment: userSegment,
      }),
    [productType, goal, userSegment],
  );

  const handoff = useMemo(
    () =>
      createStudyHandoffLink({
        scope_id: scope.scope_id,
        product_type: productType,
        goal,
        user_segment: userSegment,
        tester_count: testerCount,
        pack: packParamForHandoff(packChoice) ?? "none",
        attribution: "study_planner_web",
      }),
    [scope.scope_id, productType, goal, userSegment, testerCount, packChoice],
  );

  const lines = useMemo(() => plannerLineItems(testerCount, packChoice), [testerCount, packChoice]);
  const total = useMemo(() => plannerTotalUsdc(testerCount, packChoice), [testerCount, packChoice]);

  const recommended = scope.recommended_sample_size;
  const showRecommendHint = testerCount !== recommended;

  const copyPlan = useCallback(async () => {
    const text = formatScopeText(scope);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }, [scope]);

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <StudyPlannerWebMcp />
      <div ref={resultRef} className="tf-panel-outer flex flex-col gap-2.5 p-2.5">
        <div className="grid gap-2.5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-stretch">
          <div className="flex h-full min-h-0 flex-col px-2 py-3 md:px-3">
            <h2 className="text-lg font-medium tracking-[-0.02em] text-tf-ink">Scope</h2>
            <div className="mt-4 space-y-4">
              <ProductSelect value={productType} onChange={setProductType} />
              <LabeledSelect
                label="Goal"
                value={goal}
                options={STUDY_GOALS.map((g) => ({ value: g, label: GOAL_LABELS[g] }))}
                onChange={(v) => setGoal(v as StudyGoal)}
              />
              <LabeledSelect
                label="Who should test"
                value={userSegment}
                options={USER_SEGMENTS.map((s) => ({ value: s, label: SEGMENT_LABELS[s] }))}
                onChange={(v) => setUserSegment(v as UserSegment)}
              />
              <Field label="Testers">
                <TesterStepper
                  value={testerCount}
                  onChange={setTesterCount}
                  quickPicks={QUICK_COUNTS}
                />
                {showRecommendHint ? (
                  <p className="mt-2 text-sm text-tf-ink-3">
                    Recommended: {recommended}.{" "}
                    <button
                      type="button"
                      className="text-tf-accent-dim underline decoration-1 underline-offset-2 focus-tf"
                      onClick={() => setTesterCount(recommended)}
                    >
                      Use {recommended}
                    </button>
                  </p>
                ) : null}
              </Field>
            </div>
            <IncludedList className="mt-5 border-t border-tf-line pt-4" />
          <p className="mt-auto pt-4">
            <Link href="/guides/solana-user-testing" className="tf-btn-ghost-link text-sm">
              Read the Solana user testing guide
            </Link>
          </p>
          </div>

          <div className="tf-panel-raised flex min-h-0 min-w-0 flex-1 flex-col p-4 md:p-5">
            <StudyHead scope={scope} />
            <BriefTabs tab={briefTab} onTab={setBriefTab} scope={scope} />
            <div className="mt-auto flex flex-col">
              <BudgetSummary
                testerCount={testerCount}
                sessionMinutes={scope.session_minutes}
                lines={lines}
                total={total}
                packChoice={packChoice}
                onPackChoice={setPackChoice}
              />
              <PlannerActionRow
                copied={copied}
                onCopy={() => void copyPlan()}
                handoffUrl={handoff.url}
              />
            </div>
          </div>
        </div>
      </div>

      <MobilePlannerBar total={total} onViewPlan={() => resultRef.current?.scrollIntoView({ behavior: "smooth" })} handoffUrl={handoff.url} />
    </div>
  );
}

function PlannerActionRow({
  copied,
  onCopy,
  handoffUrl,
}: {
  copied: boolean;
  onCopy: () => void;
  handoffUrl: string;
}) {
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-tf-line-on-white pt-4 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" className="tf-btn-secondary inline-flex gap-2 px-4" onClick={onCopy}>
        <Copy size={16} aria-hidden />
        {copied ? "Copied" : "Copy study plan"}
      </button>
      <a href={handoffUrl} className="tf-btn-primary inline-flex gap-2 px-5 text-white sm:w-auto">
        <span>
          Continue on <NTrustWordmarkText onInk className="ml-1 text-[0.9375rem]" />
        </span>
        <ArrowRight size={16} aria-hidden />
      </a>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-tf-ink">{label}</span>
      {children}
    </div>
  );
}

function ProductSelect({
  value,
  onChange,
}: {
  value: ProductType;
  onChange: (v: ProductType) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <span className="mb-2 block text-sm font-medium text-tf-ink">Product type</span>
      <button
        type="button"
        className="flex h-11 w-full items-center gap-2 border border-[#858078] bg-white px-3 text-left text-[0.9375rem] font-medium text-tf-ink shadow-[var(--tf-shadow-1)] focus-tf"
        style={{ borderRadius: "var(--tf-radius-control)" }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="min-w-0 flex-1">{PRODUCT_LABELS[value]}</span>
        <ChevronDown size={18} className="shrink-0 text-tf-ink-2" aria-hidden />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-auto border border-tf-line-on-white bg-white p-1 shadow-[var(--tf-shadow-3)] focus:outline-none"
          style={{ borderRadius: "var(--tf-radius-control)" }}
        >
          {PRODUCT_TYPES.map((p) => {
            const PIcon = PRODUCT_ICONS[p];
            const selected = p === value;
            return (
              <li key={p} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`flex w-full items-center gap-3 px-2 py-2 text-left text-sm hover:bg-tf-accent-soft focus-tf ${selected ? "bg-tf-accent-soft" : ""}`}
                  style={{ borderRadius: "max(2px, calc(var(--tf-radius-control) - 2px))" }}
                  onClick={() => {
                    onChange(p);
                    setOpen(false);
                  }}
                >
                  <span className="tf-icon-tile-quiet inline-flex h-8 w-8 items-center justify-center">
                    <PIcon size={16} className="text-tf-accent-dim" aria-hidden />
                  </span>
                  <span className="flex-1 font-medium text-tf-ink">{PRODUCT_LABELS[p]}</span>
                  {selected ? <Check size={16} className="text-tf-accent-dim" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function LabeledSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const selectId = useId();
  return (
    <div>
      <label htmlFor={selectId} className="mb-2 block text-sm font-medium text-tf-ink">
        {label}
      </label>
      <PlainSelect id={selectId} value={value} options={options} onChange={onChange} />
    </div>
  );
}

function PlainSelect<T extends string>({
  id,
  value,
  options,
  onChange,
}: {
  id?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value)?.label ?? value;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        id={id}
        type="button"
        className="flex h-11 w-full items-center gap-2 border border-[#858078] bg-white px-3 text-left text-[0.9375rem] font-medium text-tf-ink shadow-[var(--tf-shadow-1)] focus-tf"
        style={{ borderRadius: "var(--tf-radius-control)" }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="min-w-0 flex-1 truncate">{current}</span>
        <ChevronDown size={18} className="shrink-0 text-tf-ink-2" aria-hidden />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto border border-tf-line-on-white bg-white p-1 shadow-[var(--tf-shadow-3)]"
          style={{ borderRadius: "var(--tf-radius-control)" }}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-tf-accent-soft focus-tf ${selected ? "bg-tf-accent-soft font-medium text-tf-ink" : "text-tf-ink-2"}`}
                  style={{ borderRadius: "max(2px, calc(var(--tf-radius-control) - 2px))" }}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span>{opt.label}</span>
                  {selected ? <Check size={16} className="text-tf-accent-dim" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function TesterStepper({
  value,
  onChange,
  quickPicks,
}: {
  value: number;
  onChange: (n: number) => void;
  quickPicks: readonly number[];
}) {
  return (
    <div className="space-y-2">
      <div
        className="flex h-12 overflow-hidden border border-[#858078] bg-white shadow-[var(--tf-shadow-1)]"
        style={{ borderRadius: "var(--tf-radius-control)" }}
      >
        <button
          type="button"
          className="flex w-12 items-center justify-center border-r border-tf-line-on-white bg-tf-surface-2 hover:bg-tf-band focus-tf"
          aria-label="Remove one tester"
          onClick={() => onChange(clampTesters(value - 1))}
        >
          <Minus size={18} aria-hidden />
        </button>
        <input
          aria-label="Testers"
          className="min-w-0 flex-1 border-0 bg-transparent text-center font-mono text-lg font-medium tabular-nums text-tf-ink focus-tf"
          type="number"
          min={1}
          max={50}
          value={value}
          onChange={(e) => onChange(clampTesters(Number(e.target.value)))}
        />
        <button
          type="button"
          className="flex w-12 items-center justify-center border-l border-tf-line-on-white bg-tf-surface-2 hover:bg-tf-band focus-tf"
          aria-label="Add one tester"
          onClick={() => onChange(clampTesters(value + 1))}
        >
          <Plus size={18} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {quickPicks.map((n) => (
          <button
            key={n}
            type="button"
            className={`h-8 min-w-[2.5rem] border px-2 text-sm font-medium tabular-nums focus-tf ${
              value === n ? "border-tf-ink bg-tf-ink text-white" : "border-tf-line-on-white bg-white text-tf-ink-2"
            }`}
            style={{ borderRadius: "var(--tf-radius-card)" }}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function IncludedList({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-sm font-medium text-tf-ink">Included</h3>
      <ul className="mt-3 space-y-2.5">
        {QUOTE_INCLUDES.map((line) => (
          <li key={line} className="flex gap-2 text-sm leading-snug text-tf-ink-2">
            <Check size={16} className="mt-0.5 shrink-0 text-tf-escrow" strokeWidth={2} aria-hidden />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StudyHead({ scope }: { scope: ReturnType<typeof scopeSolanaStudy> }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <h2 className="text-pretty text-xl font-medium tracking-[-0.03em] text-tf-ink md:text-2xl md:leading-8">
        {scope.study_title}
      </h2>
      <p className="text-sm leading-snug text-tf-ink-2">{scope.objective}</p>
    </div>
  );
}

function BriefTabs({
  tab,
  onTab,
  scope,
}: {
  tab: BriefTab;
  onTab: (t: BriefTab) => void;
  scope: ReturnType<typeof scopeSolanaStudy>;
}) {
  const tabs: { id: BriefTab; label: string }[] = [
    { id: "tasks", label: "Tasks" },
    { id: "screener", label: "Screener" },
    { id: "follow_up", label: "Follow-up questions" },
  ];

  return (
    <div className="mt-4">
      <div className="tf-segment-track mb-2 w-fit max-w-full flex-wrap" role="tablist" aria-label="Study plan">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            data-selected={tab === t.id ? true : undefined}
            className="tf-segment-item whitespace-nowrap px-2.5 text-center"
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <BriefPanel tab={tab}>
        {tab === "tasks" ? (
          <ol className="space-y-0">
            {scope.tasks.map((task, i) => (
              <li
                key={task}
                className="flex gap-2.5 border-b border-tf-line-on-white py-2 text-sm leading-snug text-tf-ink last:border-0"
              >
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center bg-tf-paper font-mono text-[0.6875rem] text-tf-ink-2" style={{ borderRadius: "var(--tf-radius-card)" }}>
                  {i + 1}
                </span>
                {task}
              </li>
            ))}
          </ol>
        ) : null}
        {tab === "screener" ? (
          <ul className="space-y-2 text-sm text-tf-ink-2">
            {scope.screener_criteria.map((c) => (
              <li key={c} className="flex gap-2 text-tf-ink-2">
                <Check size={14} className="mt-1 shrink-0 text-tf-ink-3" aria-hidden />
                {c}
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "follow_up" ? (
          <ul className="space-y-2 text-sm text-tf-ink-2">
            {scope.follow_up_questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        ) : null}
      </BriefPanel>
    </div>
  );
}

function BriefPanel({ tab, children }: { tab: BriefTab; children: React.ReactNode }) {
  return (
    <div key={tab} className="min-h-0">
      {children}
    </div>
  );
}

function BudgetSummary({
  testerCount,
  sessionMinutes,
  lines,
  total,
  packChoice,
  onPackChoice,
}: {
  testerCount: number;
  sessionMinutes: number;
  lines: { label: string; amount: number }[];
  total: number;
  packChoice: PlannerPackChoice;
  onPackChoice: (p: PlannerPackChoice) => void;
}) {
  const packs: { id: PlannerPackChoice; label: string }[] = [
    { id: "per_tester", label: "Per tester" },
    { id: "starter", label: "Starter" },
    { id: "growth", label: "Growth" },
  ];

  const showLineBreakdown = packChoice !== "per_tester" || lines.length > 1;

  return (
    <div className="mt-4 border-t border-tf-line-on-white pt-4">
      <BudgetInset
        testerCount={testerCount}
        sessionMinutes={sessionMinutes}
        total={total}
        lines={lines}
        showLineBreakdown={showLineBreakdown}
      />
      <PackPicker packs={packs} packChoice={packChoice} onPackChoice={onPackChoice} />
    </div>
  );
}

function BudgetInset({
  testerCount,
  sessionMinutes,
  total,
  lines,
  showLineBreakdown,
}: {
  testerCount: number;
  sessionMinutes: number;
  total: number;
  lines: { label: string; amount: number }[];
  showLineBreakdown: boolean;
}) {
  return (
    <div className="tf-panel-inset p-3.5 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
        <dl className="space-y-1.5 text-sm text-tf-ink-2">
          <FactRow label="Vetted Solana users" value={String(testerCount)} />
          <FactRow label="Session length" value={`${sessionMinutes} min`} />
          <FactRow label="Results after launch" value="48 hours" />
        </dl>
        <div className="sm:border-l sm:border-dashed sm:border-tf-line sm:pl-5">
          <p className="text-xs font-medium text-tf-ink-2">All-in study budget</p>
          <p className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-medium tabular-nums tracking-tight text-tf-ink">
              ${total.toLocaleString("en-US")}
            </span>
            <span className="text-sm text-tf-ink-2">USDC</span>
          </p>
        </div>
      </div>
      {showLineBreakdown ? (
        <div className="mt-3 space-y-1.5 border-t border-tf-line-on-white pt-3">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-3 text-sm">
              <span className="text-tf-ink-2">{line.label}</span>
              <span className="font-mono font-medium tabular-nums text-tf-ink">
                ${line.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PackPicker({
  packs,
  packChoice,
  onPackChoice,
}: {
  packs: { id: PlannerPackChoice; label: string }[];
  packChoice: PlannerPackChoice;
  onPackChoice: (p: PlannerPackChoice) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-tf-ink-2">Plan</span>
      <div className="tf-segment-track w-fit" role="radiogroup" aria-label="Pricing plan">
        {packs.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={packChoice === p.id}
            data-selected={packChoice === p.id ? true : undefined}
            className="tf-segment-item whitespace-nowrap px-3"
            onClick={() => onPackChoice(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="font-mono font-medium tabular-nums text-tf-ink">{value}</dd>
    </div>
  );
}

function MobilePlannerBar({
  total,
  onViewPlan,
  handoffUrl,
}: {
  total: number;
  onViewPlan: () => void;
  handoffUrl: string;
}) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-tf-line-on-white bg-white px-4 py-3.5 shadow-[0_-4px_16px_rgba(17,20,24,0.06)] lg:hidden"
      style={{ paddingBottom: "max(0.875rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-lg items-center gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-tf-ink-2">All-in budget</p>
          <p className="font-mono text-lg font-medium tabular-nums text-tf-ink">${total} USDC</p>
        </div>
        <button type="button" className="tf-btn-secondary shrink-0 px-3 text-sm" onClick={onViewPlan}>
          View plan
        </button>
        <a href={handoffUrl} className="tf-btn-primary shrink-0 px-3 text-sm">
          Continue
        </a>
      </div>
    </div>
  );
}