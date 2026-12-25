import { Suspense } from "react";

import { ForTeamsBand } from "@/components/marketing/ledger/ForTeamsBand";
import { ForTestersBand } from "@/components/marketing/ledger/ForTestersBand";
import { HeroBrowserVignette } from "@/components/marketing/ledger/HeroBrowserVignette";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { PreLaunchCountdown } from "@/components/marketing/PreLaunchCountdown";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { WaitlistWebMcp } from "@/components/marketing/WaitlistWebMcp";
import { getLaunchAtIso } from "@/lib/launch";
import { JsonLd } from "@/components/seo/JsonLd";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function PreLaunchHome() {
  const launchAtIso = getLaunchAtIso();
  const { sectionA } = prelaunchHome;

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/opengraph-image`,
  };
  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  };

  return (
    <div className="prelaunch-ledger -mx-0 pb-0">
      <JsonLd data={[orgJsonLd, siteJsonLd]} />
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
              <Suspense fallback={<div className="ledger-waitlist-card max-w-[36rem] min-h-[12rem] animate-pulse rounded-[1.125rem] bg-tf-band" />}>
                <WaitlistForm />
              </Suspense>
            </div>
          </div>
          <div className="hidden lg:flex lg:flex-col">
            <HeroBrowserVignette />
          </div>
        </LedgerFrame>
      </section>

      <ForTestersBand />
      <ForTeamsBand />
    </div>
  );
}