import Image from "next/image";
import Link from "next/link";

import { HeroStudyPreviewCard } from "@/components/marketing/HeroStudyPreviewCard";
import { PreLaunchContrasts } from "@/components/marketing/PreLaunchContrasts";
import { PreLaunchCountdown } from "@/components/marketing/PreLaunchCountdown";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { WaitlistWebMcp } from "@/components/marketing/WaitlistWebMcp";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { impliesTestUsdcOnly } from "@/lib/marketing/payout-honesty";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import { getLaunchAtIso } from "@/lib/launch";

export function PreLaunchHome() {
  const launchAtIso = getLaunchAtIso();
  const { sectionA, steps } = prelaunchHome;
  const showClusterNote = impliesTestUsdcOnly();

  return (
    <div className="prelaunch-page -mt-10 space-y-20 pb-4 sm:-mt-12 sm:space-y-24">
      <WaitlistWebMcp launchAtIso={launchAtIso} />

      <section
        className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen"
        aria-labelledby="prelaunch-hero-heading"
      >
        <div className="relative min-h-[min(70vh,620px)] w-full overflow-hidden">
          <Image
            src="/marketing/hero-editorial.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            aria-hidden
          />
          <div className="editorial-hero__scrim pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative z-[1] mx-auto flex min-h-[min(70vh,620px)] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:pb-20 sm:pt-28">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
              <div className="max-w-2xl space-y-5 text-white">
                <p className="editorial-hero__label">{sectionA.eyebrow}</p>
                <h1
                  id="prelaunch-hero-heading"
                  className="editorial-hero__headline text-balance text-4xl leading-[1.05] tracking-tight sm:text-5xl"
                >
                  {sectionA.headline}
                </h1>
                <p className="max-w-xl text-pretty text-lg text-white/88">{sectionA.subhead}</p>
                {showClusterNote ? (
                  <p className="max-w-xl text-sm text-white/75">{sectionA.clusterNote}</p>
                ) : null}
                <PreLaunchCountdown launchAtIso={launchAtIso} />
                <HeroStudyPreviewCard />
                <p className="text-sm text-white/75">
                  <Link href="/how-it-works" className="rounded underline-offset-2 hover:underline focus-tf">
                    Read how it works
                  </Link>
                  {" · "}
                  <Link href="/press" className="rounded underline-offset-2 hover:underline focus-tf">
                    Press
                  </Link>
                </p>
              </div>
              <div className="lg:translate-y-4">
                <WaitlistForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      <PreLaunchContrasts />

      <section aria-labelledby="prelaunch-steps" className="space-y-10">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="tf-section-label">{steps.kicker}</p>
            <h2 id="prelaunch-steps" className="text-2xl font-medium tracking-tight text-tf-text">
              {steps.heading}
            </h2>
            <p className="text-pretty text-tf-muted">{steps.subhead}</p>
          </div>
        </SectionReveal>
        <ol className="grid list-none gap-6 md:grid-cols-3">
          {steps.items.map((step, i) => (
            <li key={step.index}>
              <SectionReveal delayMs={i * 60}>
                <div className="tf-card-elevated flex h-full flex-col gap-3 p-6">
                  <span className="font-mono text-sm font-medium text-tf-accent">{step.index}</span>
                  <h3 className="text-lg font-medium text-tf-text">{step.title}</h3>
                  <p className="text-sm text-pretty text-tf-muted">{step.body}</p>
                </div>
              </SectionReveal>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}