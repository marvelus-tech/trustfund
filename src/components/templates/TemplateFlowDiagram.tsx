import type { TemplateDiagramId } from "@/lib/study-planner/template-page-content";

type Props = {
  id: TemplateDiagramId;
  className?: string;
};

type FlowStep = { label: string; frictionNote?: string };

const FLOW_COPY: Record<TemplateDiagramId, { title: string; steps: FlowStep[]; note: string }> = {
  dex_swap: {
    title: "DEX swap flow: where traders stall in remote tests",
    steps: [
      { label: "Connect wallet" },
      { label: "Pick token", frictionNote: "Wrong mint or hidden search" },
      { label: "Enter amount" },
      { label: "Read fees & impact", frictionNote: "Skips expanding fee lines" },
      { label: "Wallet sign", frictionNote: "Surprise approval count" },
      { label: "Verify balance" },
    ],
    note: "Friction callouts name what moderators tag in recordings, not live analytics from your app.",
  },
  wallet_onboarding: {
    title: "Wallet onboarding: where newcomers abandon",
    steps: [
      { label: "Land on product" },
      { label: "Connect wallet", frictionNote: "Wrong extension or network" },
      { label: "Fund account", frictionNote: "Bridge or faucet confusion" },
      { label: "First approval", frictionNote: "Cannot explain the signature" },
      { label: "Core action" },
      { label: "Settings" },
    ],
    note: "Use this map after connect fails or funding takes more than one wallet hop.",
  },
  blink_action: {
    title: "Solana Action link: preview to signature",
    steps: [
      { label: "Open link" },
      { label: "Read preview", frictionNote: "Misreads recipient or amount" },
      { label: "Connect wallet", frictionNote: "Opens unexpected wallet" },
      { label: "Confirm amount", frictionNote: "Assumes fees are included" },
      { label: "Sign" },
      { label: "Check activity" },
    ],
    note: "This script targets user comprehension and signing behavior, not API smoke tests.",
  },
  perps_entry: {
    title: "Perps order entry: sizing and risk readouts",
    steps: [
      { label: "Open workspace" },
      { label: "Pick market" },
      { label: "Size order", frictionNote: "Notional vs margin mix-up" },
      { label: "Risk panel", frictionNote: "Liquidation price ignored" },
      { label: "Submit" },
      { label: "Close position", frictionNote: "Cannot find reduce-only exit" },
    ],
    note: "Recruit experienced perpetuals traders unless you test first-time leverage onboarding separately.",
  },
};

export function TemplateFlowDiagram({ id, className = "" }: Props) {
  const copy = FLOW_COPY[id];
  return (
    <figure
      className={`tf-panel-raised border border-tf-line-on-white p-4 sm:p-5 ${className}`.trim()}
      aria-labelledby={`diagram-${id}-title`}
    >
      <figcaption id={`diagram-${id}-title`} className="mb-3 text-base font-medium text-tf-ink">
        {copy.title}
      </figcaption>
      <div className="w-full overflow-x-auto">
        <LinearFlow steps={copy.steps} />
      </div>
      <p className="sr-only">
        Flow steps:{" "}
        {copy.steps
          .map((s) => (s.frictionNote ? `${s.label} (${s.frictionNote})` : s.label))
          .join("; ")}
      </p>
      <p className="mt-3 text-xs leading-relaxed text-tf-ink-3">{copy.note}</p>
    </figure>
  );
}

function LinearFlow({ steps }: { steps: FlowStep[] }) {
  const w = 820;
  const h = 140;
  const gap = w / (steps.length + 1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto min-w-[560px] max-w-full" role="img" aria-labelledby="flow-diagram">
      <title id="flow-diagram">Flow diagram with friction callouts</title>
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#858078" />
        </marker>
      </defs>
      {steps.map((step, i) => {
        const x = gap * (i + 1);
        const y = 62;
        const hot = Boolean(step.frictionNote);
        const boxW = 108;
        const boxH = 40;
        return (
          <g key={step.label}>
            {i < steps.length - 1 ? (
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
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="10"
              fill="#111418"
              fontFamily="system-ui,sans-serif"
              fontWeight="500"
            >
              {wrapLabel(step.label, 16)}
            </text>
            {step.frictionNote ? (
              <text
                x={x}
                y={y + boxH / 2 + 14}
                textAnchor="middle"
                fontSize="8.5"
                fill="#8a5a00"
                fontFamily="system-ui,sans-serif"
              >
                {wrapLabel(step.frictionNote, 22)}
              </text>
            ) : null}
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