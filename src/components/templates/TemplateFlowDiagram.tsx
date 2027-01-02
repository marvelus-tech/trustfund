import type { TemplateDiagramId } from "@/lib/study-planner/template-page-content";

type Props = {
  id: TemplateDiagramId;
  className?: string;
};

/** Responsive flow maps: cool-neutral surfaces, square nodes, friction markers (no invented metrics). */
const FLOW_COPY: Record<
  TemplateDiagramId,
  { title: string; steps: { label: string; friction?: boolean }[]; note: string }
> = {
  dex_swap: {
    title: "Where a DEX swap flow usually breaks",
    steps: [
      { label: "Connect wallet" },
      { label: "Pick token", friction: true },
      { label: "Enter amount" },
      { label: "Read fees and price impact", friction: true },
      { label: "Wallet sign", friction: true },
      { label: "Verify balance" },
    ],
    note: "Friction markers are common drop-off points in remote swap studies, not metrics from your live product.",
  },
  wallet_onboarding: {
    title: "Where wallet onboarding usually breaks",
    steps: [
      { label: "Land on product" },
      { label: "Connect wallet", friction: true },
      { label: "Fund account", friction: true },
      { label: "First approval", friction: true },
      { label: "Core action" },
      { label: "Settings" },
    ],
    note: "Friction markers highlight connect, fund, and first sign, where newcomers most often abandon.",
  },
  blink_action: {
    title: "Where Blink and Action links usually break",
    steps: [
      { label: "Open action link" },
      { label: "Read preview", friction: true },
      { label: "Connect wallet", friction: true },
      { label: "Confirm amount", friction: true },
      { label: "Sign" },
      { label: "Check wallet activity" },
    ],
    note: "Friction markers focus on preview comprehension and pre-sign review, not API correctness.",
  },
  perps_entry: {
    title: "Where perps order entry usually breaks",
    steps: [
      { label: "Open workspace" },
      { label: "Pick market" },
      { label: "Size order", friction: true },
      { label: "Risk panel", friction: true },
      { label: "Submit" },
      { label: "Close position", friction: true },
    ],
    note: "Friction markers follow sizing, risk readout, and exit discovery in trading usability work.",
  },
};

export function TemplateFlowDiagram({ id, className = "" }: Props) {
  const copy = FLOW_COPY[id];
  return (
    <figure
      className={`border border-tf-line-on-white bg-tf-paper p-4 sm:p-5 ${className}`.trim()}
      style={{ borderRadius: "var(--tf-radius-card)" }}
      aria-labelledby={`diagram-${id}-title`}
    >
      <figcaption id={`diagram-${id}-title`} className="mb-3 text-sm font-medium text-tf-ink">
        {copy.title}
      </figcaption>
      <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-tf-ink-2">
        {copy.steps.map((s) => (
          <li key={s.label}>
            {s.label}
            {s.friction ? <span className="text-tf-pending"> (common friction)</span> : null}
          </li>
        ))}
      </ol>
      <div className="w-full overflow-x-auto" aria-hidden>
        {id === "dex_swap" ? <DexSwapDiagram friction={copy.steps} /> : null}
        {id === "wallet_onboarding" ? <WalletDiagram friction={copy.steps} /> : null}
        {id === "blink_action" ? <BlinkDiagram friction={copy.steps} /> : null}
        {id === "perps_entry" ? <PerpsDiagram friction={copy.steps} /> : null}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-tf-ink-3">{copy.note}</p>
    </figure>
  );
}

function DexSwapDiagram({ friction }: { friction: { label: string; friction?: boolean }[] }) {
  return <LinearFlow nodes={friction.map((s) => s.label)} friction={new Set(friction.map((s, i) => (s.friction ? i : -1)).filter((i) => i >= 0))} />;
}

function WalletDiagram({ friction }: { friction: { label: string; friction?: boolean }[] }) {
  return <LinearFlow nodes={friction.map((s) => s.label)} friction={new Set(friction.map((s, i) => (s.friction ? i : -1)).filter((i) => i >= 0))} />;
}

function BlinkDiagram({ friction }: { friction: { label: string; friction?: boolean }[] }) {
  return <LinearFlow nodes={friction.map((s) => s.label)} friction={new Set(friction.map((s, i) => (s.friction ? i : -1)).filter((i) => i >= 0))} />;
}

function PerpsDiagram({ friction }: { friction: { label: string; friction?: boolean }[] }) {
  return <LinearFlow nodes={friction.map((s) => s.label)} friction={new Set(friction.map((s, i) => (s.friction ? i : -1)).filter((i) => i >= 0))} />;
}

function LinearFlow({ nodes, friction }: { nodes: string[]; friction: Set<number> }) {
  const w = 720;
  const h = 120;
  const gap = w / (nodes.length + 1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto min-w-[520px] max-w-full" role="img" aria-hidden>
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#858078" />
        </marker>
      </defs>
      {nodes.map((label, i) => {
        const x = gap * (i + 1);
        const y = 56;
        const hot = friction.has(i);
        const boxW = 96;
        const boxH = 36;
        return (
          <g key={label}>
            {i < nodes.length - 1 ? (
              <line
                x1={x + boxW / 2}
                y1={y}
                x2={gap * (i + 2) - boxW / 2}
                y2={y}
                stroke="#cfc8ba"
                strokeWidth="1.5"
                markerEnd="url(#arrow)"
              />
            ) : null}
            <rect
              x={x - boxW / 2}
              y={y - boxH / 2}
              width={boxW}
              height={boxH}
              fill={hot ? "#fbf1dc" : "#ffffff"}
              stroke={hot ? "#8a5a00" : "#858078"}
              strokeWidth="1"
              rx="2"
              ry="2"
            />
            {hot ? (
              <text x={x} y={y - boxH / 2 - 6} textAnchor="middle" fontSize="9" fill="#8a5a00" fontFamily="system-ui,sans-serif">
                friction
              </text>
            ) : null}
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="10"
              fill="#111418"
              fontFamily="system-ui,sans-serif"
              fontWeight="500"
            >
              {wrapLabel(label, 14)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function wrapLabel(text: string, max: number): string {
  if (text.length <= max) return text;
  const i = text.lastIndexOf(" ", max);
  return `${text.slice(0, i > 0 ? i : max)}…`;
}