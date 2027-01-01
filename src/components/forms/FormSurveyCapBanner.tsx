import Link from "next/link";

import type { ResponseCapSnapshot } from "@/lib/forms/survey-pricing";

type Props = {
  formId: string;
  title: string;
  usage: ResponseCapSnapshot;
};

export function FormSurveyCapBanner({ formId, title, usage }: Props) {
  if (!usage.applies) return null;

  const cap = usage.cap ?? 0;
  const remaining = Math.max(0, cap - usage.completeCount);
  const nearCap = !usage.capReached && remaining > 0 && remaining <= Math.ceil(cap * 0.1);

  if (!usage.capReached && !nearCap && usage.completeCount === 0) {
    return (
      <p className="mt-1 text-xs text-tf-muted">
        Free own-audience limit: {cap} complete responses
        {usage.foundingAccount ? " (founding account)" : ""}.
      </p>
    );
  }

  if (usage.capReached) {
    return (
      <CapBanner
        tone="cap"
        title="Response cap reached"
        body={`"${title}" is closed to new answers on the free own-audience tier (${usage.completeCount} of ${cap} responses).`}
        formId={formId}
      />
    );
  }

  if (nearCap) {
    return (
      <CapBanner
        tone="warn"
        title={`${remaining} responses left`}
        body={`You are near the free own-audience cap (${usage.completeCount} of ${cap}).`}
        formId={formId}
      />
    );
  }

  return (
    <p className="mt-1 text-xs text-tf-muted">
      {usage.completeCount} of {cap} free responses used
      {usage.foundingAccount ? " (founding account)" : ""}.
    </p>
  );
}

function CapBanner({
  tone,
  title,
  body,
  formId,
}: {
  tone: "cap" | "warn";
  title: string;
  body: string;
  formId: string;
}) {
  const border = tone === "cap" ? "border-tf-accent/40 bg-tf-accent/5" : "border-amber-400/50 bg-amber-50/80";
  return (
    <div className={`mt-3 rounded-lg border px-4 py-3 text-sm ${border}`}>
      <p className="font-medium text-tf-text">{title}</p>
      <p className="mt-1 text-tf-ink-2">{body}</p>
      <p className="mt-3">
        <Link
          href={`/forms/${formId}/edit`}
          className="text-tf-accent underline-offset-2 hover:underline focus-tf"
        >
          Survey settings
        </Link>
        <span className="text-tf-muted"> · </span>
        <Link href="/tools/study-planner" className="text-tf-accent underline-offset-2 hover:underline focus-tf">
          Plan a panel survey
        </Link>
      </p>
    </div>
  );
}

export function SurveyResponseCapClosed({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-tf-border bg-tf-surface px-6 py-10 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-tf-ink-3">nTrust Forms</p>
      <h1 className="mt-3 text-lg font-medium text-tf-ink">This survey is full</h1>
      <p className="mt-2 text-sm text-pretty text-tf-ink-2">{message}</p>
      <p className="mt-6 text-sm">
        <a href="/forms/new" className="text-tf-accent underline-offset-2 hover:underline">
          Create your own survey on nTrust
        </a>
      </p>
    </div>
  );
}