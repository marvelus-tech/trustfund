import type { SubmissionStatus } from "@prisma/client";

const CHIP: Record<
  SubmissionStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "In progress",
    className: "bg-tf-grouped text-tf-muted border-tf-border",
  },
  SUBMITTED: {
    label: "Awaiting review",
    className: "bg-tf-accent/10 text-tf-accent border-tf-accent/30",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-tf-success/10 text-tf-success border-tf-success/30",
  },
  PAID: {
    label: "Paid",
    className: "bg-tf-success/10 text-tf-success border-tf-success/30",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-tf-danger/10 text-tf-danger border-tf-danger/30",
  },
};

export function SubmissionStatusChip({ status }: { status: SubmissionStatus }) {
  const chip = CHIP[status] ?? CHIP.PENDING;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${chip.className}`}
    >
      {chip.label}
    </span>
  );
}