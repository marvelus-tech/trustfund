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
  const launchEventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${SITE_NAME} marketplace launch`,
    startDate: launchAtIso,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "VirtualLocation", url: SITE_URL },
  };

  return (
    <div className="prelaunch-ledger -mx-0 pb-0">
      <JsonLd data={[orgJsonLd, siteJsonLd, launchEventJsonLd]} />
      <WaitlistWebMcp launchAtIso={launchAtIso} />

      <section className="border-t-0 py-8 md:py-10 lg:pt-6" aria-labelledby="prelaunch-hero-heading">
        <LedgerFrame className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-11">
          <div className="flex min-w-0 flex-col gap-6 lg:max-w-[36rem] lg:gap-7">
            <div aria-label="Launch countdown">
              <PreLaunchCountdown launchAtIso={launchAtIso} compact />
            </div>
            <h1 id="prelaunch-hero-heading" className="ledger-display-h1 text-pretty">
              {sectionA.headline}
            </h1>
            <div className="lg:hidden">
              <HeroBrowserVignette />
            </div>
            <Suspense fallback={<div className="ledger-waitlist-card max-w-[36rem] min-h-[12rem] animate-pulse rounded-[1.125rem] bg-tf-band" />}>
              <WaitlistForm />
            </Suspense>
          </div>
          <div className="hidden min-w-0 lg:block">
            <HeroBrowserVignette />
          </div>
        </LedgerFrame>
      </section>

      <ForTestersBand />
      <ForTeamsBand />
    </div>
  );
}