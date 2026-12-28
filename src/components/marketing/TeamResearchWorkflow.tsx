import { teamWorkflowSteps } from "@/lib/marketing/team-outcomes-copy";

type TeamResearchWorkflowProps = {
  heading: string;
  intro: string;
  paymentNote?: string;
  className?: string;
};

export function TeamResearchWorkflow({
  heading,
  intro,
  paymentNote,
  className = "",
}: TeamResearchWorkflowProps) {
  return (
    <section className={`space-y-8 ${className}`} aria-labelledby="team-workflow-heading">
      <div className="max-w-2xl space-y-3">
        <p className="tf-section-label">Workflow</p>
        <h2 id="team-workflow-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          {heading}
        </h2>
        <p className="text-pretty text-tf-muted">{intro}</p>
      </div>
      <ol className="grid list-none gap-6 md:grid-cols-3">
        {teamWorkflowSteps.map((step, index) => (
          <li key={step.title} className="tf-card-elevated flex flex-col gap-3 p-6">
            <span className="font-mono text-sm font-medium text-tf-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="text-lg font-medium text-tf-text">{step.title}</h3>
            <p className="text-sm text-pretty text-tf-muted">{step.body}</p>
          </li>
        ))}
      </ol>
      {paymentNote ? (
        <p className="max-w-2xl text-pretty text-sm text-tf-muted">{paymentNote}</p>
      ) : null}
    </section>
  );
}