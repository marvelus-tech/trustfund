import type { TemplateDiagramId } from "@/lib/study-planner/template-page-content";

type Props = {
  id: TemplateDiagramId;
  className?: string;
};

type FlowStep = { label: string; frictionNote?: string };

const FLOW_COPY: Record<TemplateDiagramId, { title: string; steps: FlowStep[] }> = {
  dex_swap: {
    title: "DEX swap flow: where traders stall",
    steps: [
      { label: "Connect wallet" },
      { label: "Pick token", frictionNote: "Wrong mint or hidden search" },
      { label: "Enter amount" },
      { label: "Read fees and price impact", frictionNote: "Skips expanding fee lines" },
      { label: "Wallet sign", frictionNote: "Surprise approval count" },
      { label: "Verify balance" },
    ],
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
  },
  blink_action: {
    title: "Action link: preview to signature",
    steps: [
      { label: "Open link" },
      { label: "Read preview", frictionNote: "Misreads recipient or amount" },
      { label: "Connect wallet", frictionNote: "Opens unexpected wallet" },
      { label: "Confirm amount", frictionNote: "Assumes fees are included" },
      { label: "Sign" },
      { label: "Check activity" },
    ],
  },
  perps_entry: {
    title: "Perps order entry: sizing and risk",
    steps: [
      { label: "Open workspace" },
      { label: "Pick market" },
      { label: "Size order", frictionNote: "Notional vs margin mix-up" },
      { label: "Risk panel", frictionNote: "Liquidation price ignored" },
      { label: "Submit" },
      { label: "Close position", frictionNote: "Cannot find reduce-only exit" },
    ],
  },
};

export function TemplateFlowDiagram({ id, className = "" }: Props) {
  const copy = FLOW_COPY[id];
  return (
    <figure
      className={`tf-panel-raised border border-tf-line-on-white p-4 sm:p-5 ${className}`.trim()}
      aria-labelledby={`diagram-${id}-title`}
    >
      <figcaption id={`diagram-${id}-title`} className="mb-4 text-base font-medium text-tf-ink">
        {copy.title}
      </figcaption>
      <ol className="template-flow-steps list-none">
        {copy.steps.map((step, index) => {
          const hot = Boolean(step.frictionNote);
          const last = index === copy.steps.length - 1;
          return (
            <li key={step.label} className="template-flow-step">
              <div className="min-w-0 max-w-full">
                <div
                  className={`template-flow-node font-medium leading-snug text-tf-ink ${hot ? "template-flow-node--hot" : ""}`}
                >
                  {step.label}
                </div>
                {step.frictionNote ? (
                  <p className="mt-1.5 text-sm leading-snug text-tf-pending">{step.frictionNote}</p>
                ) : null}
              </div>
              {last ? null : (
                <span className="template-flow-connector shrink-0 text-sm text-tf-ink-3" aria-hidden>
                  <span className="md:hidden">↓</span>
                  <span className="hidden md:inline">→</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}