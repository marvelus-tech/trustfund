import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

/** Illustrative study card for the pre-launch hero (not a live study). */
export function HeroStudyPreviewCard() {
  const { studyPreview } = prelaunchHome;

  return (
    <figure className="w-full max-w-md space-y-3 rounded-2xl border border-white/20 bg-white/95 p-4 text-tf-text shadow-lg backdrop-blur-sm">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="tf-section-label text-tf-muted">{studyPreview.kicker}</span>
        <span className="rounded-full border border-tf-accent/30 bg-tf-accent/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-tf-accent">
          {studyPreview.escrowPill}
        </span>
      </figcaption>
      <p className="text-sm font-medium text-tf-text">{studyPreview.studyTitle}</p>
      <blockquote className="space-y-2 border-l-2 border-tf-accent/40 pl-3">
        <p className="text-pretty text-sm text-tf-muted">&ldquo;{studyPreview.quote}&rdquo;</p>
        <p className="font-mono text-xs text-tf-tertiary">{studyPreview.timestamp}</p>
      </blockquote>
      <p className="text-xs text-tf-muted">{studyPreview.payoutHint}</p>
      <p className="text-[11px] text-tf-tertiary">{studyPreview.disclaimer}</p>
    </figure>
  );
}