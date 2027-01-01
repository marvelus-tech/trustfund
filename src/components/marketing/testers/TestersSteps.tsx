import { ClipboardDocumentListIconSolid, VideoCameraIconSolid, CheckBadgeIconSolid } from "@/components/ui/heroicons";

type Step = {
  title: string;
  body: string;
};

const STEP_ICONS = [ClipboardDocumentListIconSolid, VideoCameraIconSolid, CheckBadgeIconSolid] as const;

export function TestersSteps({ items }: { items: readonly Step[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {items.map((step, index) => {
        const Icon = STEP_ICONS[index] ?? ClipboardDocumentListIconSolid;
        return (
          <li key={step.title} className="ledger-card flex flex-col gap-3 p-5 sm:p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-tf-accent-dim/10 text-tf-accent-dim">
              <Icon size={20} />
            </span>
            <h3 className="text-lg font-semibold tracking-tight text-tf-ink">{step.title}</h3>
            <p className="text-sm leading-relaxed text-tf-ink-2">{step.body}</p>
          </li>
        );
      })}
    </ol>
  );
}