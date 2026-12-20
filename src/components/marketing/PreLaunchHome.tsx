import { ClosingWaitlistBand } from "@/components/marketing/ledger/ClosingWaitlistBand";
import { ComparisonSection } from "@/components/marketing/ledger/ComparisonSection";
import { EditorialPeopleBand } from "@/components/marketing/ledger/EditorialPeopleBand";
import { FeeMathSection } from "@/components/marketing/ledger/FeeMathSection";
import { HeroBrowserVignette } from "@/components/marketing/ledger/HeroBrowserVignette";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { StepsShowcase } from "@/components/marketing/ledger/StepsShowcase";
import { PreLaunchCountdown } from "@/components/marketing/PreLaunchCountdown";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { WaitlistWebMcp } from "@/components/marketing/WaitlistWebMcp";
import { getLaunchAtIso } from "@/lib/launch";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

export function PreLaunchHome() {
  const launchAtIso = getLaunchAtIso();
  const { sectionA } = prelaunchHome;

  return (
    <div className="prelaunch-ledger -mx-0 pb-0">
      <WaitlistWebMcp launchAtIso={launchAtIso} />

      <section className="pt-5 md:pt-6" aria-label="Launch countdown">
        <LedgerFrame>
          <PreLaunchCountdown launchAtIso={launchAtIso} />
        </LedgerFrame>
      </section>

      <section className="border-t-0 py-8 md:py-10" aria-labelledby="prelaunch-hero-heading">
        <LedgerFrame className="grid gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-11">
          <div className="flex flex-col justify-center">
            <h1 id="prelaunch-hero-heading" className="ledger-display-h1 text-pretty">
              {sectionA.headline}
              <br />
              <span className="text-tf-ink-2">{sectionA.headlineMuted}</span>
            </h1>
            <p className="mt-5 max-w-xl text-[1.1875rem] leading-[1.85rem] tracking-tight text-tf-ink-2">
              {sectionA.subhead}
            </p>
            <div className="mt-6 lg:hidden">
              <HeroBrowserVignette />
            </div>
            <div className="mt-7">
              <WaitlistForm />
            </div>
          </div>
          <div className="hidden lg:flex lg:flex-col">
            <HeroBrowserVignette />
          </div>
        </LedgerFrame>
      </section>

      <EditorialPeopleBand />
      <ComparisonSection />
      <StepsShowcase />
      <FeeMathSection />
      <ClosingWaitlistBand />
    </div>
  );
}