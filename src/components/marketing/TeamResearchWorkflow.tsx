"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";

import {
  CheckBadgeIconSolid,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardDocumentListIconSolid,
  PlusIcon,
  VideoCameraIconSolid,
} from "@/components/ui/heroicons";
import { teamWorkflowPhotoCards } from "@/lib/marketing/team-outcomes-copy";

type TeamResearchWorkflowProps = {
  heading: string;
  intro: string;
  paymentNote?: string;
  className?: string;
};

const ICONS = {
  clipboard: ClipboardDocumentListIconSolid,
  video: VideoCameraIconSolid,
  check: CheckBadgeIconSolid,
} as const;

export function TeamResearchWorkflow({
  heading,
  intro,
  paymentNote,
  className = "",
}: TeamResearchWorkflowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = useCallback((direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-workflow-card]");
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.85;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  return (
    <section className={`space-y-6 ${className}`} aria-labelledby="team-workflow-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="tf-section-label">Workflow</p>
          <h2 id="team-workflow-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {heading}
          </h2>
          <p className="text-pretty text-sm text-tf-muted sm:text-base">{intro}</p>
        </div>
        <WorkflowCarouselControls onPrev={() => scrollByCard(-1)} onNext={() => scrollByCard(1)} />
      </div>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 scrollbar-none md:grid md:snap-none md:grid-cols-3 md:overflow-visible md:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {teamWorkflowPhotoCards.map((card) => (
          <WorkflowPhotoCard key={card.title} card={card} />
        ))}
      </div>

      {paymentNote ? (
        <p className="max-w-2xl text-pretty text-sm text-tf-muted">{paymentNote}</p>
      ) : null}
    </section>
  );
}

function WorkflowCarouselControls({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex shrink-0 gap-2 md:hidden">
      <button
        type="button"
        onClick={onPrev}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-tf-border bg-white text-tf-text shadow-sm transition-colors hover:bg-tf-subtle focus-tf"
        aria-label="Previous workflow step"
      >
        <ChevronLeftIcon size={18} />
      </button>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-tf-border bg-white text-tf-text shadow-sm transition-colors hover:bg-tf-subtle focus-tf"
        aria-label="Next workflow step"
      >
        <ChevronRightIcon size={18} />
      </button>
    </div>
  );
}

function WorkflowPhotoCard({ card }: { card: (typeof teamWorkflowPhotoCards)[number] }) {
  const Icon = ICONS[card.icon];

  return (
    <article
      data-workflow-card
      className="relative aspect-[3/4] w-[min(88vw,320px)] shrink-0 snap-center overflow-hidden rounded-2xl border border-tf-border md:w-auto md:shrink"
    >
      <Image
        src={card.image}
        alt={card.imageAlt}
        fill
        sizes="(max-width: 768px) 88vw, 33vw"
        className="object-cover"
        style={{
          objectPosition:
            "imageObjectPosition" in card && card.imageObjectPosition
              ? card.imageObjectPosition
              : "center",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[35%] bg-gradient-to-b from-black/55 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent to-[45%]"
        aria-hidden
      />

      <div className="absolute inset-0 flex flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="brand-gradient-icon-tile h-10 w-10">
              <span className="brand-gradient-icon-tile__bg" aria-hidden />
              <span className="brand-gradient-icon-tile__grain" aria-hidden />
              <Icon size={20} className="relative z-[1] text-white" />
            </span>
            <div>
              <p className="text-[0.72rem] font-medium uppercase tracking-[0.08em] text-white/80">
                {card.eyebrow}
              </p>
              <h3 className="mt-0.5 text-lg font-medium leading-snug tracking-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.55)]">
                {card.title}
              </h3>
            </div>
          </div>
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/90 text-tf-text shadow-sm"
            aria-hidden
          >
            <PlusIcon size={18} />
          </span>
        </div>

        <div>
          <p className="text-sm leading-snug text-white/85">{card.body}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
            {card.facts.map((fact) => (
              <div key={fact.label}>
                <p className="text-xl font-medium tabular-nums tracking-tight text-white sm:text-2xl">
                  {fact.value}
                </p>
                <p className="mt-0.5 text-[0.65rem] leading-snug text-white/75">{fact.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}