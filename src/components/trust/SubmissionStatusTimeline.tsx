import type { ReactNode } from "react";
import type { SubmissionStatus } from "@prisma/client";

const STEPS: { key: string; label: string }[] = [
  { key: "started", label: "Recording started" },
  { key: "submitted", label: "Submitted" },
  { key: "review", label: "Under review" },
  { key: "outcome", label: "Outcome" },
];

function stepIndexForStatus(status: SubmissionStatus): number {
  switch (status) {
    case "PENDING":
      return 0;
    case "SUBMITTED":
      return 2;
    case "APPROVED":
    case "PAID":
    case "REJECTED":
      return 3;
    default:
      return 0;
  }
}

function outcomeLabel(status: SubmissionStatus): string {
  switch (status) {
    case "PAID":
      return "Approved and paid";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    default:
      return "Pending decision";
  }
}

type Props = {
  status: SubmissionStatus;
  submittedAt?: string | null;
  updatedAt?: string;
};

export function SubmissionStatusTimeline({ status, submittedAt, updatedAt }: Props) {
  const activeIdx = stepIndexForStatus(status);

  return (
    <ol className="space-y-0" aria-label="Submission status">
      {STEPS.map((step, idx) => {
        const done = idx < activeIdx;
        const current = idx === activeIdx;
        const label = step.key === "outcome" ? outcomeLabel(status) : step.label;
        let detail: string | undefined;
        if (step.key === "submitted" && submittedAt) {
          detail = new Date(submittedAt).toLocaleString();
        }
        if (
          step.key === "outcome" &&
          (status === "PAID" || status === "REJECTED") &&
          updatedAt
        ) {
          detail = new Date(updatedAt).toLocaleString();
        }

        const isRejected = status === "REJECTED" && step.key === "outcome";
        const isPaid = status === "PAID" && step.key === "outcome";

        let icon = "○";
        let iconClass = "text-tf-tertiary border-tf-border";
        if (done) {
          icon = "✓";
          iconClass = "text-tf-success border-tf-success/40 bg-tf-success/5";
        } else if (current) {
          icon = "●";
          iconClass = "text-tf-accent border-tf-accent/50 bg-tf-accent/5";
          if (isRejected) {
            iconClass = "text-tf-danger border-tf-danger/40 bg-tf-danger/5";
          }
          if (isPaid) {
            iconClass = "text-tf-success border-tf-success/40 bg-tf-success/5";
          }
        }

        return (
          <li key={step.key} className="flex gap-3">
            <StepIcon
              showConnector={idx < STEPS.length - 1}
              done={done}
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${iconClass}`}
            >
              {icon}
            </StepIcon>
            <div className="pb-4">
              <p
                className={`text-sm font-medium ${current || done ? "text-tf-text" : "text-tf-muted"}`}
              >
                {label}
              </p>
              {detail ? <p className="text-xs text-tf-muted">{detail}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepIcon({
  children,
  className,
  showConnector,
  done,
}: {
  children: ReactNode;
  className: string;
  showConnector: boolean;
  done: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center">
      <span className={className} aria-hidden>
        {children}
      </span>
      {showConnector ? (
        <span
          className={`absolute top-7 bottom-0 w-px ${done ? "bg-tf-success/30" : "bg-tf-border"}`}
        />
      ) : null}
    </div>
  );
}